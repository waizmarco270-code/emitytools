'use client';

import React, { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import {
  ArrowLeft,
  ShieldCheck,
  Zap,
  Upload,
  Send,
  Lock,
  Unlock,
  Download,
  Copy,
  Check,
  Trash2,
  FileText,
  ExternalLink,
  Sparkles,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Crown,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { useToast } from '../../components/common/Toast';
import {
  ActiveTransferState,
  BeamMessage,
  ConnectionStatus,
  IncomingTransferOffer,
  PeerDevice,
  ReceivedFileItem,
} from '../../components/tools/airdrop/types';
import {
  EmityDropSession,
  generateRoomPin,
  getLocalDeviceLabel,
} from '../../components/tools/airdrop/webrtcAirDrop';
import { AirDropRadar } from '../../components/tools/airdrop/AirDropRadar';
import { IncomingOfferModal } from '../../components/tools/airdrop/IncomingOfferModal';
import { ResumeSessionBanner } from '../../components/common/ResumeSessionBanner';
import {
  LocalToolSession,
  clearLocalSession,
  loadLocalSession,
  recordToolHistoryMetadata,
  saveLocalSession,
} from '@/lib/sessionStore';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

const AirDropStudioInner: React.FC = () => {
  const { user } = useUser();
  const searchParams = useSearchParams();
  const { success, error, info } = useToast();

  // Device & Connection State
  const [deviceName, setDeviceName] = useState<string>(() => getLocalDeviceLabel().name);
  const [roomPin, setRoomPin] = useState<string>('');
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [statusMessage, setStatusMessage] = useState('Initializing P2P radar...');
  const [peerDevice, setPeerDevice] = useState<PeerDevice | null>(null);

  // File Queue & PIN Lock
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [requirePin, setRequirePin] = useState(false);
  const [transferPin, setTransferPin] = useState('');

  // Transfer & Incoming Offer State
  const [incomingOffer, setIncomingOffer] = useState<IncomingTransferOffer | null>(null);
  const [transferState, setTransferState] = useState<ActiveTransferState | null>(null);
  const [receivedFiles, setReceivedFiles] = useState<ReceivedFileItem[]>([]);

  // Universal Text / Link Beam
  const [beamInput, setBeamInput] = useState('');
  const [beamMessages, setBeamMessages] = useState<BeamMessage[]>([]);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [savedSession, setSavedSession] = useState<LocalToolSession<{
    beamMessages: BeamMessage[];
    deviceName: string;
  }> | null>(null);

  const sessionRef = useRef<EmityDropSession | null>(null);

  // Personalize device name if signed into Clerk & check saved session
  useEffect(() => {
    if (user?.firstName) {
      const base = getLocalDeviceLabel();
      setDeviceName(`${user.firstName}'s ${base.platform}`);
    }
    if (user?.id) {
      loadLocalSession<{ beamMessages: BeamMessage[]; deviceName: string }>(
        user.id,
        'airdrop'
      ).then((sess) => {
        if (sess && sess.state?.beamMessages?.length > 0) {
          setSavedSession(sess);
        }
      });
    }
  }, [user]);

  // Auto-save beamed messages & device name locally
  useEffect(() => {
    if (!user?.id || beamMessages.length === 0) return;
    saveLocalSession({
      userId: user.id,
      toolSlug: 'airdrop',
      toolName: 'EmityDrop P2P',
      summary: `${beamMessages.length} beamed text/links saved`,
      state: {
        beamMessages: beamMessages.slice(0, 30),
        deviceName,
      },
    });
  }, [user?.id, beamMessages, deviceName]);

  const initSession = useCallback(() => {
    const sess = new EmityDropSession(deviceName, {
      onStatusChange: (nextStatus, msg) => {
        setStatus(nextStatus);
        if (msg) setStatusMessage(msg);
        if (nextStatus === 'disconnected') {
          setPeerDevice(null);
        }
      },
      onPeerConnected: (peer) => {
        setPeerDevice(peer);
        success(`Connected to ${peer.name}!`);
      },
      onIncomingOffer: (offer) => {
        setIncomingOffer(offer);
      },
      onTransferProgress: (state) => {
        setTransferState(state);
        if (state.status === 'declined') {
          info('Peer declined the incoming transfer.');
        } else if (state.status === 'error' && state.errorMessage) {
          error(state.errorMessage);
        } else if (state.status === 'completed') {
          if (user?.id) {
            recordToolHistoryMetadata(user.id, {
              toolSlug: 'airdrop',
              toolName: 'EmityDrop P2P',
              action: state.direction === 'send' ? 'Sent P2P Files' : 'Received P2P Files',
              fileName: state.currentFileName,
              fileSizeBytes: state.totalBytes,
              summary: `${state.totalFiles} file(s) • ${formatBytes(state.totalBytes)}`,
            });
          }
          success(
            state.direction === 'send'
              ? 'All files delivered directly to peer!'
              : 'All files received & saved to gallery!'
          );
        }
      },
      onFileReceived: (file) => {
        setReceivedFiles((prev) => [file, ...prev]);
      },
      onBeamMessage: (msg) => {
        setBeamMessages((prev) => [msg, ...prev]);
        info(`Received beamed text from ${msg.senderName}`);
      },
    });
    sessionRef.current = sess;
    return sess;
  }, [deviceName, success, error, info]);

  // Mount: auto-join ?room=XXXXXX if present, otherwise host a fresh 6-digit PIN
  useEffect(() => {
    const sess = initSession();
    const urlRoom = searchParams?.get('room')?.replace(/\D/g, '');

    if (urlRoom && urlRoom.length >= 4) {
      setRoomPin(urlRoom);
      sess.joinRoom(urlRoom).catch(() => {
        error(`Room ${urlRoom} not found or expired. Starting your own room.`);
        const fresh = generateRoomPin();
        setRoomPin(fresh);
        sess.hostRoom(fresh).catch(() => {});
      });
    } else {
      const fresh = generateRoomPin();
      setRoomPin(fresh);
      sess.hostRoom(fresh).catch(() => {});
    }

    return () => {
      sess.cleanup();
    };
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleHostNewRoom = async () => {
    if (!sessionRef.current) return;
    const fresh = generateRoomPin();
    setRoomPin(fresh);
    setPeerDevice(null);
    await sessionRef.current.hostRoom(fresh);
    info(`New AirDrop PIN ready: ${fresh}`);
  };

  const handleJoinRoom = async (pin: string) => {
    if (!sessionRef.current) return;
    try {
      setRoomPin(pin);
      await sessionRef.current.joinRoom(pin);
    } catch {
      error(`Could not find active Room ${pin}. Check the PIN and try again.`);
    }
  };

  const handleDisconnect = async () => {
    await handleHostNewRoom();
  };

  const handleSendFiles = async () => {
    if (!sessionRef.current || status !== 'connected' || queuedFiles.length === 0) return;
    if (requirePin && !transferPin.trim()) {
      error('Please enter a transfer PIN or disable PIN lock.');
      return;
    }
    await sessionRef.current.sendFilesOffer(queuedFiles, requirePin ? transferPin : undefined);
  };

  const handleSendBeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionRef.current || !beamInput.trim()) return;
    const msg = sessionRef.current.sendTextBeam(beamInput);
    if (msg) {
      setBeamMessages((prev) => [msg, ...prev]);
      setBeamInput('');
    }
  };

  const handleDownloadAll = () => {
    receivedFiles.forEach((f, idx) => {
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = f.url;
        a.download = f.name;
        a.click();
      }, idx * 150);
    });
  };

  const isConnected = status === 'connected';

  return (
    <>
      <SEOHead
        title="EmityDrop — Free P2P Client-Side AirDrop File Sharing"
        description="Send unlimited files, videos, photos, and links directly between devices via encrypted WebRTC P2P with zero server uploads."
        canonical="/tools/airdrop"
      />

      <div className="min-h-screen bg-[#080808] text-text-primary px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto flex flex-col gap-6">
        {/* Top Breadcrumb & Header */}
        <div className="flex flex-col gap-3">
          {savedSession && beamMessages.length === 0 && (
            <ResumeSessionBanner
              summary={savedSession.summary}
              updatedAt={savedSession.updatedAt}
              onResume={() => {
                setBeamMessages(savedSession.state.beamMessages || []);
                if (savedSession.state.deviceName) setDeviceName(savedSession.state.deviceName);
                setSavedSession(null);
              }}
              onDiscard={async () => {
                if (user?.id) await clearLocalSession(user.id, 'airdrop');
                setSavedSession(null);
              }}
            />
          )}
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-white transition-colors w-fit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Explore Tools</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5 flex-wrap">
                <span>EmityDrop P2P</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-gradient-to-r from-sky-500/20 to-amber-500/20 text-amber-300 border border-amber-400/30 font-bold uppercase inline-flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  <span>Premium AirDrop</span>
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl">
                Instant device-to-device file &amp; link sharing with zero compression, zero file size limits, and zero server storage.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-[11px] text-text-muted">
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>End-to-End DTLS</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-sky-400" />
                <span>Unlimited File Size</span>
              </span>
            </div>
          </div>
        </div>

        {/* Main 2-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: RADAR + DROPZONE + TRANSFER PROGRESS */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <AirDropRadar
              status={status}
              statusMessage={statusMessage}
              roomPin={roomPin}
              deviceName={deviceName}
              peerDevice={peerDevice}
              onUpdateDeviceName={(n) => {
                setDeviceName(n);
                sessionRef.current?.updateDeviceName(n);
              }}
              onHostNewRoom={handleHostNewRoom}
              onJoinRoom={handleJoinRoom}
              onDisconnect={handleDisconnect}
            />

            {/* Active Transfer Progress Card */}
            {transferState && (
              <div className="p-4 rounded-2xl bg-[#111111]/90 border border-white/10 flex flex-col gap-2.5 shadow-xl">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    {transferState.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : transferState.status === 'declined' || transferState.status === 'error' ? (
                      <XCircle className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-sky-400 animate-spin" />
                    )}
                    <span>
                      {transferState.status === 'waiting-approval'
                        ? 'Waiting for peer to accept...'
                        : transferState.status === 'completed'
                        ? 'Transfer Complete!'
                        : transferState.status === 'declined'
                        ? 'Transfer Declined by Peer'
                        : transferState.status === 'error'
                        ? transferState.errorMessage || 'Transfer Error'
                        : `${transferState.direction === 'send' ? 'Sending' : 'Receiving'} (${transferState.currentFileIndex}/${transferState.totalFiles}): ${transferState.currentFileName}`}
                    </span>
                  </span>

                  <span className="font-mono font-bold text-sky-300">
                    {transferState.percent}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      transferState.status === 'completed'
                        ? 'bg-emerald-400'
                        : transferState.status === 'declined' || transferState.status === 'error'
                        ? 'bg-rose-500'
                        : 'bg-gradient-to-r from-sky-400 to-cyan-300'
                    }`}
                    style={{ width: `${transferState.percent}%` }}
                  />
                </div>

                {transferState.status === 'transferring' && (
                  <div className="flex items-center justify-between text-[11px] font-mono text-text-muted">
                    <span>
                      {formatBytes(transferState.transferredBytes)} / {formatBytes(transferState.totalBytes)}
                    </span>
                    <span>
                      {transferState.speedMBps.toFixed(2)} MB/s • ETA {Math.ceil(transferState.etaSec)}s
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Multi-File Dropzone */}
            <div className="rounded-3xl bg-[#111111]/90 border border-white/10 p-5 flex flex-col gap-4 shadow-xl">
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = Array.from(e.dataTransfer.files || []);
                  if (dropped.length > 0) {
                    setQueuedFiles((prev) => [...prev, ...dropped]);
                  }
                }}
                className="group rounded-2xl bg-[#0b0b0e] border-2 border-dashed border-white/15 hover:border-sky-400/60 p-7 text-center cursor-pointer transition-all flex flex-col items-center gap-3"
              >
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const picked = Array.from(e.target.files || []);
                    if (picked.length > 0) {
                      setQueuedFiles((prev) => [...prev, ...picked]);
                    }
                  }}
                />
                <div className="p-3.5 rounded-2xl bg-sky-500/15 text-sky-300 border border-sky-500/30 group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Drop Photos, Videos, PDFs or Any File
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">
                    Select multiple files — sent directly at full quality with zero compression
                  </p>
                </div>
              </label>

              {/* Queued Files List */}
              {queuedFiles.length > 0 && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs text-text-secondary">
                    <span className="font-semibold text-white">
                      Ready to Send ({queuedFiles.length} {queuedFiles.length === 1 ? 'file' : 'files'})
                    </span>
                    <button
                      type="button"
                      onClick={() => setQueuedFiles([])}
                      className="text-rose-400 hover:underline text-[11px]"
                    >
                      Clear Queue
                    </button>
                  </div>

                  <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto pr-1">
                    {queuedFiles.map((file, idx) => (
                      <div
                        key={`${file.name}-${idx}`}
                        className="p-2.5 rounded-xl bg-surface border border-white/[0.06] flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-sky-400 flex-shrink-0" />
                          <span className="text-xs font-medium text-white truncate">{file.name}</span>
                          <span className="text-[10px] font-mono text-text-muted flex-shrink-0">
                            ({formatBytes(file.size)})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setQueuedFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1 text-text-muted hover:text-rose-400"
                          aria-label="Remove file"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Optional Transfer PIN Lock */}
                  <div className="p-3 rounded-xl bg-surface/60 border border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setRequirePin((p) => !p)}
                      className="flex items-center gap-2 text-xs font-semibold text-white"
                    >
                      {requirePin ? (
                        <Lock className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Unlock className="w-4 h-4 text-text-muted" />
                      )}
                      <span>{requirePin ? 'PIN Lock Enabled' : 'Optional Transfer PIN Lock'}</span>
                    </button>

                    {requirePin && (
                      <input
                        type="text"
                        placeholder="Set PIN (e.g. 1234)"
                        value={transferPin}
                        onChange={(e) => setTransferPin(e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-[#181818] border border-amber-500/40 text-xs text-white focus:outline-none w-36"
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleSendFiles}
                    disabled={!isConnected || transferState?.status === 'transferring'}
                    className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-40 transition-all"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {isConnected
                        ? `AirDrop ${queuedFiles.length} ${queuedFiles.length === 1 ? 'File' : 'Files'} Now`
                        : 'Connect to a Device First'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: UNIVERSAL TEXT/LINK BEAM + RECEIVED FILES GALLERY */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* 1. Live Text & Link Beam */}
            <div className="rounded-3xl bg-[#111111]/90 border border-white/10 p-5 flex flex-col gap-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-amber-500/15 text-amber-300">
                    <MessageSquare className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">Text &amp; Link Beam</h3>
                    <p className="text-[11px] text-text-muted">
                      Instant P2P clipboard between devices
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSendBeam} className="flex gap-2">
                <input
                  type="text"
                  placeholder={isConnected ? 'Paste URL, code, or note...' : 'Connect a device to beam text...'}
                  value={beamInput}
                  onChange={(e) => setBeamInput(e.target.value)}
                  disabled={!isConnected}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#181818] border border-white/10 text-xs text-white placeholder:text-text-muted focus:outline-none focus:border-sky-400 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!isConnected || !beamInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition-all disabled:opacity-40"
                >
                  Beam
                </button>
              </form>

              {beamMessages.length > 0 && (
                <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                  {beamMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-xl border text-xs flex flex-col gap-1.5 ${
                        m.sender === 'me'
                          ? 'bg-sky-500/10 border-sky-500/25'
                          : 'bg-surface border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-text-muted">
                        <span className="font-bold text-white">
                          {m.sender === 'me' ? 'You' : m.senderName}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(m.text);
                            setCopiedMsgId(m.id);
                            setTimeout(() => setCopiedMsgId(null), 1500);
                          }}
                          className="flex items-center gap-1 text-sky-300 hover:underline"
                        >
                          {copiedMsgId === m.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      {m.isUrl ? (
                        <a
                          href={m.text}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-300 hover:underline break-all flex items-center gap-1"
                        >
                          <span>{m.text}</span>
                          <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        </a>
                      ) : (
                        <p className="text-white break-words whitespace-pre-wrap">{m.text}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Received Files Gallery */}
            <div className="rounded-3xl bg-[#111111]/90 border border-white/10 p-5 flex flex-col gap-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-emerald-500/15 text-emerald-300">
                    <Download className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Received Files ({receivedFiles.length})
                    </h3>
                    <p className="text-[11px] text-text-muted">
                      Preview &amp; save received items locally
                    </p>
                  </div>
                </div>

                {receivedFiles.length > 1 && (
                  <button
                    type="button"
                    onClick={handleDownloadAll}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-bold text-[11px] hover:bg-emerald-400 transition-colors"
                  >
                    Save All
                  </button>
                )}
              </div>

              {receivedFiles.length === 0 ? (
                <div className="py-10 text-center text-xs text-text-muted">
                  Files received from a peer will appear here with instant previews.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 max-h-96 overflow-y-auto pr-1">
                  {receivedFiles.map((f) => (
                    <div
                      key={f.id}
                      className="p-3 rounded-2xl bg-[#0b0b0e] border border-white/[0.08] flex flex-col gap-2.5"
                    >
                      {f.type.startsWith('image/') && (
                        <img
                          src={f.url}
                          alt={f.name}
                          className="w-full max-h-48 object-contain rounded-xl bg-black/50"
                        />
                      )}
                      {f.type.startsWith('video/') && (
                        <video
                          src={f.url}
                          controls
                          className="w-full max-h-48 rounded-xl bg-black"
                        />
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{f.name}</p>
                          <p className="text-[10px] font-mono text-text-muted">
                            {formatBytes(f.size)}
                          </p>
                        </div>

                        <a
                          href={f.url}
                          download={f.name}
                          className="px-3 py-1.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition-colors flex items-center gap-1.5 flex-shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Apple AirDrop-Style Incoming Offer Prompt */}
      <IncomingOfferModal
        offer={incomingOffer}
        onAccept={(pinAttempt) => {
          if (incomingOffer && sessionRef.current) {
            sessionRef.current.respondToOffer(incomingOffer.batchId, true, pinAttempt);
            setIncomingOffer(null);
          }
        }}
        onDecline={() => {
          if (incomingOffer && sessionRef.current) {
            sessionRef.current.respondToOffer(incomingOffer.batchId, false);
            setIncomingOffer(null);
          }
        }}
      />
    </>
  );
};

export const AirDropPage: React.FC = () => (
  <Suspense
    fallback={
      <div className="min-h-screen bg-[#080808] flex items-center justify-center text-xs text-text-muted">
        Loading EmityDrop Radar...
      </div>
    }
  >
    <AirDropStudioInner />
  </Suspense>
);

