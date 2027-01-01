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

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export function generateCamPin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * WebRTC Mobile-to-PC Wireless Webcam Bridge using Firestore signaling.
 * Zero video ever passes through any server — strictly direct P2P!
 */
export class MobileCamBridge {
  private pc: RTCPeerConnection | null = null;
  private roomId: string | null = null;
  private unsubs: Unsubscribe[] = [];

  /**
   * PC SIDE: Wait for a mobile phone to open ?cam=PIN and send its live camera stream
   */
  public async hostReceiver(
    pin: string,
    onRemoteStream: (stream: MediaStream) => void,
    onStatus: (status: string) => void
  ): Promise<void> {
    await this.cleanup();
    this.roomId = pin;
    onStatus('waiting');

    this.pc = new RTCPeerConnection(RTC_CONFIG);
    this.pc.addTransceiver('video', { direction: 'recvonly' });
    this.pc.addTransceiver('audio', { direction: 'recvonly' });

    const roomRef = doc(db, 'emitycam_rooms', pin);
    const offerCandidates = collection(roomRef, 'offerCandidates');
    const answerCandidates = collection(roomRef, 'answerCandidates');
    await this.clearSubcollections(pin);

    this.pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        onRemoteStream(event.streams[0]);
        onStatus('connected');
      }
    };

    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        addDoc(offerCandidates, event.candidate.toJSON()).catch(() => {});
      }
    };

    this.pc.onconnectionstatechange = () => {
      const st = this.pc?.connectionState;
      if (st === 'disconnected' || st === 'failed' || st === 'closed') {
        onStatus('disconnected');
      }
    };

    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);

    await setDoc(roomRef, {
      offer: { sdp: offer.sdp, type: offer.type },
      createdAt: serverTimestamp(),
    });

    const unsubRoom = onSnapshot(roomRef, async (snap) => {
      const data = snap.data();
      if (data?.answer && this.pc && !this.pc.currentRemoteDescription) {
        onStatus('connecting');
        await this.pc.setRemoteDescription(new RTCSessionDescription(data.answer)).catch(() => {});
      }
    });
    this.unsubs.push(unsubRoom);

    const unsubCands = onSnapshot(answerCandidates, (snap) => {
      snap.docChanges().forEach((c) => {
        if (c.type === 'added' && this.pc) {
          this.pc.addIceCandidate(new RTCIceCandidate(c.doc.data())).catch(() => {});
        }
      });
    });
    this.unsubs.push(unsubCands);
  }

  /**
   * MOBILE SIDE: Capture phone camera & stream directly to the waiting PC
   */
  public async startMobileSender(
    pin: string,
    facingMode: 'user' | 'environment',
    onStatus: (status: string) => void
  ): Promise<MediaStream> {
    await this.cleanup();
    this.roomId = pin;
    onStatus('connecting');

    const roomRef = doc(db, 'emitycam_rooms', pin);
    const snap = await getDoc(roomRef);
    if (!snap.exists() || !snap.data()?.offer) {
      throw new Error('Room PIN not found or expired');
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode,
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: true,
    });

    this.pc = new RTCPeerConnection(RTC_CONFIG);
    const offerCandidates = collection(roomRef, 'offerCandidates');
    const answerCandidates = collection(roomRef, 'answerCandidates');

    stream.getTracks().forEach((track) => {
      this.pc!.addTrack(track, stream);
    });

    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        addDoc(answerCandidates, event.candidate.toJSON()).catch(() => {});
      }
    };

    this.pc.onconnectionstatechange = () => {
      const st = this.pc?.connectionState;
      if (st === 'connected') onStatus('streaming');
      if (st === 'disconnected' || st === 'failed') onStatus('disconnected');
    };

    await this.pc.setRemoteDescription(new RTCSessionDescription(snap.data().offer));
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    await setDoc(roomRef, { answer: { sdp: answer.sdp, type: answer.type } }, { merge: true });

    const unsubCands = onSnapshot(offerCandidates, (s) => {
      s.docChanges().forEach((c) => {
        if (c.type === 'added' && this.pc) {
          this.pc.addIceCandidate(new RTCIceCandidate(c.doc.data())).catch(() => {});
        }
      });
    });
    this.unsubs.push(unsubCands);

    onStatus('streaming');
    return stream;
  }

  private async clearSubcollections(pin: string) {
    try {
      const ref = doc(db, 'emitycam_rooms', pin);
      const [o, a] = await Promise.all([
        getDocs(collection(ref, 'offerCandidates')),
        getDocs(collection(ref, 'answerCandidates')),
      ]);
      await Promise.all([
        ...o.docs.map((d) => deleteDoc(d.ref)),
        ...a.docs.map((d) => deleteDoc(d.ref)),
      ]);
    } catch {}
  }

  public async cleanup() {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    if (this.pc) {
      try {
        this.pc.close();
      } catch {}
      this.pc = null;
    }
    if (this.roomId) {
      const id = this.roomId;
      this.roomId = null;
      await this.clearSubcollections(id);
      try {
        await deleteDoc(doc(db, 'emitycam_rooms', id));
      } catch {}
    }
  }
}
