import {
  collection,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  addDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  BeamMessage,
  ConnectionStatus,
  IncomingTransferOffer,
  PeerDevice,
  ReceivedFileItem,
  TransferFileMeta,
  ActiveTransferState,
} from './types';

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

const CHUNK_SIZE = 64 * 1024; // 64 KB chunks for rock-solid cross-browser WebRTC
const HIGH_WATER_MARK = 512 * 1024; // 512 KB backpressure limit

export function getLocalDeviceLabel(customName?: string): { name: string; platform: string } {
  if (typeof navigator === 'undefined') {
    return { name: customName || 'Emity Device', platform: 'Web' };
  }
  const ua = navigator.userAgent;
  let os = 'Desktop';
  if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Browser';
  if (/Edg/i.test(ua)) browser = 'Edge';
  else if (/Chrome/i.test(ua)) browser = 'Chrome';
  else if (/Safari/i.test(ua)) browser = 'Safari';
  else if (/Firefox/i.test(ua)) browser = 'Firefox';

  return {
    name: customName?.trim() || `${browser} on ${os}`,
    platform: os,
  };
}

export function generateRoomPin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function playAirDropChime(type: 'connect' | 'incoming' | 'complete' = 'incoming'): void {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const notes =
      type === 'connect'
        ? [523.25, 659.25]
        : type === 'complete'
        ? [587.33, 783.99, 1046.5]
        : [659.25, 880.0];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.26);
    });
    setTimeout(() => ctx.close().catch(() => {}), 800);
  } catch {}
}

/**
 * Create a tiny compressed thumbnail (< 15KB) for image files so receiver can preview before accepting
 */
export async function createTinyThumbnail(file: File): Promise<string | undefined> {
  if (!file.type.startsWith('image/') || file.size > 25 * 1024 * 1024) return undefined;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const maxDim = 96;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.65));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(undefined);
    };
    img.src = url;
  });
}

export interface AirDropSessionCallbacks {
  onStatusChange: (status: ConnectionStatus, message?: string) => void;
  onPeerConnected: (peer: PeerDevice) => void;
  onIncomingOffer: (offer: IncomingTransferOffer) => void;
  onTransferProgress: (state: ActiveTransferState) => void;
  onFileReceived: (file: ReceivedFileItem) => void;
  onBeamMessage: (msg: BeamMessage) => void;
}

export class EmityDropSession {
  private pc: RTCPeerConnection | null = null;
  private channel: RTCDataChannel | null = null;
  private roomId: string | null = null;
  private unsubs: Unsubscribe[] = [];
  private deviceInfo: { name: string; platform: string };
  private callbacks: AirDropSessionCallbacks;

  // Pending outgoing batch waiting for receiver Accept/Decline
  private pendingOutgoing: {
    batchId: string;
    files: File[];
    metas: TransferFileMeta[];
    pin?: string;
    totalSize: number;
  } | null = null;

  // Incoming receive state
  private incomingMetaQueue: TransferFileMeta[] = [];
  private currentReceiveFile: TransferFileMeta | null = null;
  private currentReceiveChunks: Uint8Array[] = [];
  private currentReceiveBytes = 0;
  private batchTotalBytes = 0;
  private batchReceivedBytes = 0;
  private batchTotalFiles = 0;
  private batchReceivedFiles = 0;
  private batchStartTime = 0;
  private activeBatchId = '';

  constructor(deviceName: string, callbacks: AirDropSessionCallbacks) {
    this.deviceInfo = getLocalDeviceLabel(deviceName);
    this.callbacks = callbacks;
  }

  public updateDeviceName(name: string) {
    this.deviceInfo = getLocalDeviceLabel(name);
    this.sendJson({ type: 'HELLO', device: this.deviceInfo });
  }

  /**
   * HOST: Create a room in Firestore and wait for a peer to join
   */
  public async hostRoom(roomPin: string): Promise<void> {
    await this.cleanup();
    this.roomId = roomPin;
    this.callbacks.onStatusChange('waiting-peer', `Waiting on Room ${roomPin}...`);

    this.pc = new RTCPeerConnection(RTC_CONFIG);
    const roomRef = doc(db, 'airdrop_rooms', roomPin);
    const offerCandidates = collection(roomRef, 'offerCandidates');
    const answerCandidates = collection(roomRef, 'answerCandidates');

    // Clear old subcollections if room pin was reused
    await this.clearRoomSubcollections(roomPin);

    // Create reliable ordered DataChannel
    this.channel = this.pc.createDataChannel('emitydrop', { ordered: true });
    this.setupDataChannel(this.channel);

    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        addDoc(offerCandidates, event.candidate.toJSON()).catch(() => {});
      }
    };

    this.pc.onconnectionstatechange = () => {
      const st = this.pc?.connectionState;
      if (st === 'disconnected' || st === 'failed' || st === 'closed') {
        this.callbacks.onStatusChange('disconnected', 'Peer disconnected');
      }
    };

    const offerDesc = await this.pc.createOffer();
    await this.pc.setLocalDescription(offerDesc);

    await setDoc(roomRef, {
      offer: { sdp: offerDesc.sdp, type: offerDesc.type },
      hostName: this.deviceInfo.name,
      createdAt: serverTimestamp(),
    });

    // Listen for answer
    const unsubRoom = onSnapshot(roomRef, async (snapshot) => {
      const data = snapshot.data();
      if (data?.answer && this.pc && !this.pc.currentRemoteDescription) {
        this.callbacks.onStatusChange('connecting', 'Establishing encrypted P2P tunnel...');
        try {
          await this.pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        } catch {}
      }
    });
    this.unsubs.push(unsubRoom);

    // Listen for remote ICE candidates
    const unsubCandidates = onSnapshot(answerCandidates, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' && this.pc) {
          const cand = new RTCIceCandidate(change.doc.data());
          this.pc.addIceCandidate(cand).catch(() => {});
        }
      });
    });
    this.unsubs.push(unsubCandidates);
  }

  /**
   * JOIN: Connect to an existing room PIN via Firestore signaling
   */
  public async joinRoom(roomPin: string): Promise<void> {
    await this.cleanup();
    this.roomId = roomPin;
    this.callbacks.onStatusChange('connecting', `Connecting to Room ${roomPin}...`);

    const roomRef = doc(db, 'airdrop_rooms', roomPin);
    const snap = await getDoc(roomRef);
    if (!snap.exists() || !snap.data()?.offer) {
      this.callbacks.onStatusChange('error', `Room ${roomPin} not found or expired.`);
      throw new Error('Room not found');
    }

    this.pc = new RTCPeerConnection(RTC_CONFIG);
    const offerCandidates = collection(roomRef, 'offerCandidates');
    const answerCandidates = collection(roomRef, 'answerCandidates');

    this.pc.ondatachannel = (event) => {
      this.channel = event.channel;
      this.setupDataChannel(this.channel);
    };

    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        addDoc(answerCandidates, event.candidate.toJSON()).catch(() => {});
      }
    };

    this.pc.onconnectionstatechange = () => {
      const st = this.pc?.connectionState;
      if (st === 'disconnected' || st === 'failed' || st === 'closed') {
        this.callbacks.onStatusChange('disconnected', 'Peer disconnected');
      }
    };

    await this.pc.setRemoteDescription(new RTCSessionDescription(snap.data().offer));
    const answerDesc = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answerDesc);

    await setDoc(
      roomRef,
      {
        answer: { sdp: answerDesc.sdp, type: answerDesc.type },
      },
      { merge: true }
    );

    const unsubCandidates = onSnapshot(offerCandidates, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' && this.pc) {
          const cand = new RTCIceCandidate(change.doc.data());
          this.pc.addIceCandidate(cand).catch(() => {});
        }
      });
    });
    this.unsubs.push(unsubCandidates);
  }

  private setupDataChannel(dc: RTCDataChannel) {
    dc.binaryType = 'arraybuffer';
    dc.bufferedAmountLowThreshold = HIGH_WATER_MARK / 2;

    dc.onopen = () => {
      this.callbacks.onStatusChange('connected', 'Direct P2P Tunnel Ready');
      playAirDropChime('connect');
      this.sendJson({ type: 'HELLO', device: this.deviceInfo });
    };

    dc.onclose = () => {
      this.callbacks.onStatusChange('disconnected', 'P2P connection closed');
    };

    dc.onmessage = (event) => {
      if (typeof event.data === 'string') {
        try {
          const msg = JSON.parse(event.data);
          this.handleControlMessage(msg);
        } catch {}
      } else if (event.data instanceof ArrayBuffer) {
        this.handleBinaryChunk(new Uint8Array(event.data));
      }
    };
  }

  private sendJson(obj: Record<string, unknown>) {
    if (this.channel && this.channel.readyState === 'open') {
      this.channel.send(JSON.stringify(obj));
    }
  }

  /**
   * Send a live text / URL beam
   */
  public sendTextBeam(text: string): BeamMessage | null {
    const trimmed = text.trim();
    if (!trimmed || !this.channel || this.channel.readyState !== 'open') return null;

    const msg: BeamMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text: trimmed,
      sender: 'me',
      senderName: this.deviceInfo.name,
      timestamp: Date.now(),
      isUrl: /^https?:\/\//i.test(trimmed),
    };

    this.sendJson({
      type: 'TEXT_BEAM',
      id: msg.id,
      text: msg.text,
      senderName: msg.senderName,
      timestamp: msg.timestamp,
      isUrl: msg.isUrl,
    });

    return msg;
  }

  /**
   * Propose sending a batch of files (waits for receiver Accept / PIN check)
   */
  public async sendFilesOffer(files: File[], pin?: string): Promise<void> {
    if (!this.channel || this.channel.readyState !== 'open' || files.length === 0) return;

    const batchId = `batch-${Date.now()}`;
    const metas: TransferFileMeta[] = [];
    let totalSize = 0;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      totalSize += f.size;
      const thumb = await createTinyThumbnail(f);
      metas.push({
        id: `f-${Date.now()}-${i}`,
        name: f.name,
        size: f.size,
        type: f.type || 'application/octet-stream',
        thumbnailUrl: thumb,
      });
    }

    this.pendingOutgoing = {
      batchId,
      files,
      metas,
      pin: pin?.trim() || undefined,
      totalSize,
    };

    this.callbacks.onTransferProgress({
      batchId,
      direction: 'send',
      currentFileName: metas[0].name,
      currentFileIndex: 0,
      totalFiles: files.length,
      transferredBytes: 0,
      totalBytes: totalSize,
      speedMBps: 0,
      etaSec: 0,
      percent: 0,
      status: 'waiting-approval',
    });

    this.sendJson({
      type: 'BATCH_OFFER',
      batchId,
      senderName: this.deviceInfo.name,
      files: metas,
      totalSize,
      requirePin: Boolean(pin?.trim()),
    });
  }

  /**
   * Receiver responds Accept / Decline
   */
  public respondToOffer(batchId: string, accept: boolean, pinAttempt?: string) {
    if (!accept) {
      this.sendJson({ type: 'BATCH_DECLINE', batchId });
      return;
    }
    this.sendJson({
      type: 'BATCH_ACCEPT',
      batchId,
      pinAttempt: pinAttempt?.trim() || '',
    });
  }

  private handleControlMessage(msg: Record<string, unknown>) {
    switch (msg.type) {
      case 'HELLO': {
        const dev = msg.device as { name: string; platform: string };
        if (dev) {
          this.callbacks.onPeerConnected({
            name: dev.name,
            platform: dev.platform,
            connectedAt: Date.now(),
          });
        }
        break;
      }

      case 'TEXT_BEAM': {
        playAirDropChime('incoming');
        this.callbacks.onBeamMessage({
          id: String(msg.id),
          text: String(msg.text),
          sender: 'peer',
          senderName: String(msg.senderName || 'Peer'),
          timestamp: Number(msg.timestamp || Date.now()),
          isUrl: Boolean(msg.isUrl),
        });
        break;
      }

      case 'BATCH_OFFER': {
        playAirDropChime('incoming');
        const files = (msg.files as TransferFileMeta[]) || [];
        this.incomingMetaQueue = files;
        this.batchTotalSize = Number(msg.totalSize || 0);
        this.batchTotalBytes = Number(msg.totalSize || 0);
        this.batchTotalFiles = files.length;
        this.batchReceivedFiles = 0;
        this.batchReceivedBytes = 0;
        this.activeBatchId = String(msg.batchId);

        this.callbacks.onIncomingOffer({
          batchId: String(msg.batchId),
          senderName: String(msg.senderName || 'Nearby Device'),
          files,
          totalSize: Number(msg.totalSize || 0),
          requirePin: Boolean(msg.requirePin),
        });
        break;
      }

      case 'BATCH_DECLINE': {
        if (this.pendingOutgoing && this.pendingOutgoing.batchId === msg.batchId) {
          this.callbacks.onTransferProgress({
            batchId: this.pendingOutgoing.batchId,
            direction: 'send',
            currentFileName: this.pendingOutgoing.metas[0]?.name || '',
            currentFileIndex: 0,
            totalFiles: this.pendingOutgoing.files.length,
            transferredBytes: 0,
            totalBytes: this.pendingOutgoing.totalSize,
            speedMBps: 0,
            etaSec: 0,
            percent: 0,
            status: 'declined',
          });
          this.pendingOutgoing = null;
        }
        break;
      }

      case 'BATCH_ACCEPT': {
        if (this.pendingOutgoing && this.pendingOutgoing.batchId === msg.batchId) {
          if (this.pendingOutgoing.pin && this.pendingOutgoing.pin !== msg.pinAttempt) {
            this.sendJson({ type: 'PIN_INVALID', batchId: this.pendingOutgoing.batchId });
            this.callbacks.onTransferProgress({
              batchId: this.pendingOutgoing.batchId,
              direction: 'send',
              currentFileName: this.pendingOutgoing.metas[0]?.name || '',
              currentFileIndex: 0,
              totalFiles: this.pendingOutgoing.files.length,
              transferredBytes: 0,
              totalBytes: this.pendingOutgoing.totalSize,
              speedMBps: 0,
              etaSec: 0,
              percent: 0,
              status: 'error',
              errorMessage: 'Receiver entered an incorrect transfer PIN.',
            });
            this.pendingOutgoing = null;
            return;
          }
          this.streamOutgoingBatch();
        }
        break;
      }

      case 'PIN_INVALID': {
        this.callbacks.onTransferProgress({
          batchId: String(msg.batchId),
          direction: 'receive',
          currentFileName: '',
          currentFileIndex: 0,
          totalFiles: this.batchTotalFiles,
          transferredBytes: 0,
          totalBytes: this.batchTotalBytes,
          speedMBps: 0,
          etaSec: 0,
          percent: 0,
          status: 'error',
          errorMessage: 'Incorrect PIN code. Transfer rejected by sender.',
        });
        break;
      }

      case 'FILE_START': {
        const meta = msg.meta as TransferFileMeta;
        this.currentReceiveFile = meta;
        this.currentReceiveChunks = [];
        this.currentReceiveBytes = 0;
        if (this.batchReceivedFiles === 0) {
          this.batchStartTime = performance.now();
        }
        break;
      }

      case 'FILE_END': {
        if (this.currentReceiveFile) {
          const blob = new Blob(this.currentReceiveChunks as BlobPart[], {
            type: this.currentReceiveFile.type,
          });
          const url = URL.createObjectURL(blob);
          this.callbacks.onFileReceived({
            id: this.currentReceiveFile.id,
            name: this.currentReceiveFile.name,
            size: this.currentReceiveFile.size,
            type: this.currentReceiveFile.type,
            url,
            blob,
            receivedAt: Date.now(),
          });
          this.batchReceivedFiles++;
          this.currentReceiveFile = null;
          this.currentReceiveChunks = [];
          this.currentReceiveBytes = 0;

          if (this.batchReceivedFiles >= this.batchTotalFiles) {
            playAirDropChime('complete');
            this.callbacks.onTransferProgress({
              batchId: this.activeBatchId,
              direction: 'receive',
              currentFileName: 'All files received!',
              currentFileIndex: this.batchTotalFiles,
              totalFiles: this.batchTotalFiles,
              transferredBytes: this.batchTotalBytes,
              totalBytes: this.batchTotalBytes,
              speedMBps: 0,
              etaSec: 0,
              percent: 100,
              status: 'completed',
            });
          }
        }
        break;
      }
    }
  }

  private batchTotalSize = 0;

  private handleBinaryChunk(chunk: Uint8Array) {
    if (!this.currentReceiveFile) return;
    this.currentReceiveChunks.push(chunk);
    this.currentReceiveBytes += chunk.byteLength;
    this.batchReceivedBytes += chunk.byteLength;

    const elapsedSec = Math.max(0.05, (performance.now() - this.batchStartTime) / 1000);
    const speedMBps = this.batchReceivedBytes / (1024 * 1024) / elapsedSec;
    const remainingBytes = Math.max(0, this.batchTotalBytes - this.batchReceivedBytes);
    const etaSec = speedMBps > 0.01 ? remainingBytes / (speedMBps * 1024 * 1024) : 0;
    const percent =
      this.batchTotalBytes > 0
        ? Math.min(99, Math.round((this.batchReceivedBytes / this.batchTotalBytes) * 100))
        : 0;

    this.callbacks.onTransferProgress({
      batchId: this.activeBatchId,
      direction: 'receive',
      currentFileName: this.currentReceiveFile.name,
      currentFileIndex: this.batchReceivedFiles + 1,
      totalFiles: this.batchTotalFiles,
      transferredBytes: this.batchReceivedBytes,
      totalBytes: this.batchTotalBytes,
      speedMBps,
      etaSec,
      percent,
      status: 'transferring',
    });
  }

  private async waitForBufferDrain(dc: RTCDataChannel): Promise<void> {
    if (dc.bufferedAmount <= HIGH_WATER_MARK) return;
    await new Promise<void>((resolve) => {
      const onLow = () => {
        dc.removeEventListener('bufferedamountlow', onLow);
        resolve();
      };
      dc.addEventListener('bufferedamountlow', onLow);
      // Safety fallback timeout
      setTimeout(() => {
        dc.removeEventListener('bufferedamountlow', onLow);
        resolve();
      }, 250);
    });
  }

  private async streamOutgoingBatch() {
    const batch = this.pendingOutgoing;
    const dc = this.channel;
    if (!batch || !dc || dc.readyState !== 'open') return;

    const startTime = performance.now();
    let totalSent = 0;

    for (let i = 0; i < batch.files.length; i++) {
      const file = batch.files[i];
      const meta = batch.metas[i];

      this.sendJson({ type: 'FILE_START', meta });

      let offset = 0;
      while (offset < file.size) {
        if (dc.readyState !== 'open') return;

        await this.waitForBufferDrain(dc);
        const slice = file.slice(offset, offset + CHUNK_SIZE);
        const buf = await slice.arrayBuffer();
        dc.send(buf);

        offset += buf.byteLength;
        totalSent += buf.byteLength;

        const elapsedSec = Math.max(0.05, (performance.now() - startTime) / 1000);
        const speedMBps = totalSent / (1024 * 1024) / elapsedSec;
        const remaining = Math.max(0, batch.totalSize - totalSent);
        const etaSec = speedMBps > 0.01 ? remaining / (speedMBps * 1024 * 1024) : 0;
        const percent =
          batch.totalSize > 0
            ? Math.min(99, Math.round((totalSent / batch.totalSize) * 100))
            : 100;

        this.callbacks.onTransferProgress({
          batchId: batch.batchId,
          direction: 'send',
          currentFileName: file.name,
          currentFileIndex: i + 1,
          totalFiles: batch.files.length,
          transferredBytes: totalSent,
          totalBytes: batch.totalSize,
          speedMBps,
          etaSec,
          percent,
          status: 'transferring',
        });
      }

      this.sendJson({ type: 'FILE_END', fileId: meta.id });
    }

    playAirDropChime('complete');
    this.callbacks.onTransferProgress({
      batchId: batch.batchId,
      direction: 'send',
      currentFileName: 'All files delivered!',
      currentFileIndex: batch.files.length,
      totalFiles: batch.files.length,
      transferredBytes: batch.totalSize,
      totalBytes: batch.totalSize,
      speedMBps: 0,
      etaSec: 0,
      percent: 100,
      status: 'completed',
    });
    this.pendingOutgoing = null;
  }

  private async clearRoomSubcollections(roomPin: string) {
    try {
      const roomRef = doc(db, 'airdrop_rooms', roomPin);
      const [offerDocs, answerDocs] = await Promise.all([
        getDocs(collection(roomRef, 'offerCandidates')),
        getDocs(collection(roomRef, 'answerCandidates')),
      ]);
      await Promise.all([
        ...offerDocs.docs.map((d) => deleteDoc(d.ref)),
        ...answerDocs.docs.map((d) => deleteDoc(d.ref)),
      ]);
    } catch {}
  }

  public async cleanup() {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];

    if (this.channel) {
      try {
        this.channel.close();
      } catch {}
      this.channel = null;
    }
    if (this.pc) {
      try {
        this.pc.close();
      } catch {}
      this.pc = null;
    }
    if (this.roomId) {
      const id = this.roomId;
      this.roomId = null;
      await this.clearRoomSubcollections(id);
      try {
        await deleteDoc(doc(db, 'airdrop_rooms', id));
      } catch {}
    }
  }
}

