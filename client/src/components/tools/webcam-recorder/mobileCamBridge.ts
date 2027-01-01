const FIREBASE_PROJECT_ID =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'emitytools';
const FIREBASE_API_KEY =
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBJc9-HAb7dIS7Kjc4TcFnvUTRkhRI8BjM';

// Reuses the verified `airdrop_rooms` collection (with `cam_` doc prefix)
// so existing Firestore rules work immediately without extra setup!
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/airdrop_rooms`;

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

export function generateCamPin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function docIdForPin(pin: string): string {
  return `cam_${pin.replace(/\D/g, '')}`;
}

async function waitForIceGathering(pc: RTCPeerConnection, timeoutMs = 1500): Promise<void> {
  if (pc.iceGatheringState === 'complete') return;
  await new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      pc.removeEventListener('icegatheringstatechange', onState);
      resolve();
    };
    const onState = () => {
      if (pc.iceGatheringState === 'complete') finish();
    };
    pc.addEventListener('icegatheringstatechange', onState);
    setTimeout(finish, timeoutMs);
  });
}

async function writeRoomDoc(
  docId: string,
  fields: Record<string, { stringValue: string }>,
  updateMask?: string[]
): Promise<void> {
  const params = new URLSearchParams({ key: FIREBASE_API_KEY });
  if (updateMask) {
    updateMask.forEach((f) => params.append('updateMask.fieldPaths', f));
  }
  const res = await fetch(`${BASE_URL}/${docId}?${params.toString()}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Signaling write failed (${res.status}): ${errText.slice(0, 120)}`);
  }
}

async function readRoomDoc(docId: string): Promise<Record<string, { stringValue?: string }> | null> {
  const res = await fetch(`${BASE_URL}/${docId}?key=${FIREBASE_API_KEY}`, {
    method: 'GET',
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Signaling read failed (${res.status})`);
  }
  const data = await res.json();
  return data?.fields || null;
}

async function deleteRoomDoc(docId: string): Promise<void> {
  try {
    await fetch(`${BASE_URL}/${docId}?key=${FIREBASE_API_KEY}`, {
      method: 'DELETE',
    });
  } catch {}
}

/**
 * Ultra-fast WebRTC Mobile-to-PC Wireless Webcam Bridge using pure Firestore HTTPS REST API.
 * - Zero "client is offline" errors (no flaky WebChannel sockets on mobile Jio/Airtel/Safari!)
 * - Bundled ICE gathering (1 single round-trip per peer = sub-second pairing!)
 * - Zero video ever passes through any server — strictly direct P2P!
 */
export class MobileCamBridge {
  private pc: RTCPeerConnection | null = null;
  private docId: string | null = null;
  private isHost = false;
  private pollTimer: ReturnType<typeof setInterval> | null = null;

  /**
   * PC SIDE: Create room offer (with bundled ICE) & poll fast for phone answer
   */
  public async hostReceiver(
    pin: string,
    onRemoteStream: (stream: MediaStream) => void,
    onStatus: (status: string) => void
  ): Promise<void> {
    await this.cleanup();
    this.docId = docIdForPin(pin);
    this.isHost = true;
    onStatus('waiting');

    this.pc = new RTCPeerConnection(RTC_CONFIG);
    this.pc.addTransceiver('video', { direction: 'recvonly' });
    this.pc.addTransceiver('audio', { direction: 'recvonly' });

    this.pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        onRemoteStream(event.streams[0]);
        onStatus('connected');
      } else if (event.track) {
        onRemoteStream(new MediaStream([event.track]));
        onStatus('connected');
      }
    };

    this.pc.onconnectionstatechange = () => {
      const st = this.pc?.connectionState;
      if (st === 'connected') onStatus('connected');
      if (st === 'disconnected' || st === 'failed' || st === 'closed') {
        onStatus('disconnected');
      }
    };

    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    await waitForIceGathering(this.pc, 1800);

    const localOffer = this.pc.localDescription;
    if (!localOffer) throw new Error('Failed to generate WebRTC offer.');

    await writeRoomDoc(this.docId, {
      offerJson: { stringValue: JSON.stringify({ type: localOffer.type, sdp: localOffer.sdp }) },
      createdAtIso: { stringValue: new Date().toISOString() },
    });

    const activeDocId = this.docId;
    this.pollTimer = setInterval(async () => {
      if (!this.pc || this.pc.currentRemoteDescription) {
        if (this.pollTimer) {
          clearInterval(this.pollTimer);
          this.pollTimer = null;
        }
        return;
      }
      try {
        const fields = await readRoomDoc(activeDocId);
        const answerJson = fields?.answerJson?.stringValue;
        if (answerJson && this.pc && !this.pc.currentRemoteDescription) {
          onStatus('connecting');
          const parsed = JSON.parse(answerJson);
          await this.pc.setRemoteDescription(new RTCSessionDescription(parsed));
          if (this.pollTimer) {
            clearInterval(this.pollTimer);
            this.pollTimer = null;
          }
        }
      } catch {}
    }, 700);
  }

  /**
   * MOBILE SIDE: Acquire camera IMMEDIATELY, read offer via fast HTTPS REST, send bundled answer!
   */
  public async startMobileSender(
    pin: string,
    facingMode: 'user' | 'environment',
    onStatus: (status: string) => void,
    onLocalPreview?: (stream: MediaStream) => void
  ): Promise<MediaStream> {
    await this.cleanup();
    this.docId = docIdForPin(pin);
    this.isHost = false;
    onStatus('connecting');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Camera API unavailable. Please open in Chrome/Safari over HTTPS.');
    }

    // Start room lookup in parallel with camera permission popup!
    const roomPromise = readRoomDoc(this.docId);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
    } catch {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: true,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
      }
    }

    if (onLocalPreview) {
      onLocalPreview(stream);
    }

    const fields = await roomPromise;
    const offerJson = fields?.offerJson?.stringValue;
    if (!offerJson) {
      throw new Error(`Room PIN ${pin} not found or expired. Refresh the QR code on your PC.`);
    }

    this.pc = new RTCPeerConnection(RTC_CONFIG);
    stream.getTracks().forEach((track) => {
      this.pc!.addTrack(track, stream);
    });

    this.pc.onconnectionstatechange = () => {
      const st = this.pc?.connectionState;
      if (st === 'connected') onStatus('streaming');
      if (st === 'disconnected' || st === 'failed') onStatus('disconnected');
    };

    const offer = JSON.parse(offerJson);
    await this.pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    await waitForIceGathering(this.pc, 1800);

    const localAnswer = this.pc.localDescription;
    if (!localAnswer) throw new Error('Failed to create WebRTC answer.');

    await writeRoomDoc(
      this.docId,
      {
        answerJson: { stringValue: JSON.stringify({ type: localAnswer.type, sdp: localAnswer.sdp }) },
      },
      ['answerJson']
    );

    onStatus('streaming');
    return stream;
  }

  public async cleanup() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    if (this.pc) {
      try {
        this.pc.close();
      } catch {}
      this.pc = null;
    }
    if (this.isHost && this.docId) {
      const id = this.docId;
      this.docId = null;
      this.isHost = false;
      await deleteRoomDoc(id);
    } else {
      this.docId = null;
      this.isHost = false;
    }
  }
}
