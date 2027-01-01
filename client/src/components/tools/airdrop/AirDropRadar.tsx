'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Radio,
  Copy,
  Check,
  Smartphone,
  Laptop,
  Edit3,
  Link2,
  Wifi,
  RefreshCw,
  ArrowRight,
  Power,
} from 'lucide-react';
import { ConnectionStatus, PeerDevice } from './types';
import { CollapsibleQrScanner } from './CollapsibleQrScanner';

interface AirDropRadarProps {
  status: ConnectionStatus;
  statusMessage: string;
  roomPin: string;
  deviceName: string;
  peerDevice: PeerDevice | null;
  onUpdateDeviceName: (name: string) => void;
  onHostNewRoom: () => void;
  onJoinRoom: (pin: string) => void;
  onDisconnect: () => void;
}

export const AirDropRadar: React.FC<AirDropRadarProps> = ({
  status,
  statusMessage,
  roomPin,
  deviceName,
  peerDevice,
  onUpdateDeviceName,
  onHostNewRoom,
  onJoinRoom,
  onDisconnect,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [joinInput, setJoinInput] = useState('');
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(deviceName);

  useEffect(() => {
    setTempName(deviceName);
  }, [deviceName]);

  useEffect(() => {
    if (!roomPin || typeof window === 'undefined') return;
    const url = `${window.location.origin}/tools/airdrop?room=${roomPin}`;
    QRCode.toDataURL(url, {
      width: 220,
      margin: 2,
      color: {
        dark: '#ffffff',
        light: '#111111',
      },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [roomPin]);

  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/tools/airdrop?room=${roomPin}` : '';

  const copyPin = () => {
    navigator.clipboard.writeText(roomPin);
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 1800);
  };

  const copyLink = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinInput.replace(/\D/g, '');
    if (cleaned.length >= 4) {
      onJoinRoom(cleaned);
    }
  };

  const isConnected = status === 'connected';

  return (
    <div className="w-full rounded-3xl bg-gradient-to-b from-[#141418] to-[#0b0b0e] border border-white/10 p-5 sm:p-6 shadow-2xl flex flex-col gap-5">
      {/* Top Status & Device Name */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <span
            className={`p-2 rounded-xl border ${
              isConnected
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
            }`}
          >
            <Radio className={`w-4 h-4 ${status === 'waiting-peer' ? 'animate-pulse' : ''}`} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">
                {isConnected ? 'Encrypted P2P Connected' : 'AirDrop Radar Active'}
              </span>
              <span
                className={`w-2 h-2 rounded-full ${
                  isConnected
                    ? 'bg-emerald-400'
                    : status === 'waiting-peer'
                    ? 'bg-sky-400 animate-ping'
                    : 'bg-amber-400'
                }`}
              />
            </div>
            <p className="text-[11px] text-text-muted">{statusMessage}</p>
          </div>
        </div>

        {/* Editable Device Name */}
        <div className="flex items-center gap-1.5">
          {isEditingName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateDeviceName(tempName);
                setIsEditingName(false);
              }}
              className="flex items-center gap-1"
            >
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                maxLength={28}
                autoFocus
                className="px-2.5 py-1 rounded-lg bg-[#181818] border border-white/20 text-xs text-white focus:outline-none w-36"
              />
              <button
                type="submit"
                className="px-2 py-1 rounded-lg bg-white text-black text-[11px] font-bold"
              >
                Save
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditingName(true)}
              className="px-2.5 py-1 rounded-lg bg-surface hover:bg-white/10 border border-white/10 text-[11px] text-text-secondary hover:text-white flex items-center gap-1.5 transition-colors"
              title="Rename this device"
            >
              <Laptop className="w-3.5 h-3.5 text-sky-400" />
              <span className="max-w-[140px] truncate">{deviceName}</span>
              <Edit3 className="w-3 h-3 text-text-muted" />
            </button>
          )}
        </div>
      </div>

      {/* Center Animated Radar & Pairing */}
      {isConnected && peerDevice ? (
        <div className="py-6 flex flex-col items-center text-center gap-4">
          <div className="relative flex items-center justify-center w-36 h-36">
            <div className="absolute inset-0 rounded-full border border-emerald-500/30 animate-ping opacity-30" />
            <div className="absolute inset-3 rounded-full border border-emerald-500/40 bg-emerald-500/5" />
            <div className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500/30 to-teal-500/20 border-2 border-emerald-400 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.35)]">
              {peerDevice.platform === 'iOS' || peerDevice.platform === 'Android' ? (
                <Smartphone className="w-8 h-8 text-emerald-300" />
              ) : (
                <Laptop className="w-8 h-8 text-emerald-300" />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
              Direct Tunnel Active
            </span>
            <h3 className="text-lg font-extrabold text-white">{peerDevice.name}</h3>
            <p className="text-xs text-text-muted flex items-center justify-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span>Zero-upload DTLS encrypted channel ready</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onDisconnect}
            className="mt-1 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <Power className="w-3.5 h-3.5" />
            <span>Disconnect Peer</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          {/* Left: Host QR Code & 6-Digit PIN */}
          <div className="p-4 rounded-2xl bg-[#0e0e12] border border-white/[0.08] flex flex-col items-center text-center gap-3">
            <span className="text-[11px] font-mono uppercase tracking-wider text-sky-300 font-bold">
              1. Scan QR or Share PIN
            </span>

            {qrDataUrl && (
              <div className="p-2 rounded-2xl bg-[#111111] border border-white/15 shadow-lg">
                <img src={qrDataUrl} alt="AirDrop Room QR Code" className="w-36 h-36 rounded-xl" />
              </div>
            )}

            <div className="flex items-center gap-2">
              <div className="px-3.5 py-1.5 rounded-xl bg-surface border border-white/15 font-mono text-lg font-black tracking-[0.2em] text-white">
                {roomPin}
              </div>
              <button
                type="button"
                onClick={copyPin}
                className="p-2 rounded-xl bg-surface hover:bg-white/10 border border-white/10 text-text-secondary hover:text-white transition-colors"
                title="Copy 6-digit PIN"
              >
                {copiedPin ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={copyLink}
                className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Link Copied!' : 'Copy Invite Link'}</span>
              </button>
              <button
                type="button"
                onClick={onHostNewRoom}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-text-secondary hover:text-white transition-colors"
                title="Generate new room PIN"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right: Join Another Device by PIN */}
          <div className="p-4 rounded-2xl bg-[#0e0e12] border border-white/[0.08] flex flex-col justify-between gap-4 h-full">
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                2. Connect to Another Device
              </span>
              <h4 className="text-sm font-bold text-white">Enter 6-Digit Room PIN</h4>
              <p className="text-xs text-text-muted leading-relaxed">
                Open EmityDrop on your phone or friend&apos;s laptop and enter their 6-digit PIN below to pair directly.
              </p>
            </div>

            <form onSubmit={handleJoinSubmit} className="flex flex-col gap-2.5">
              <input
                type="text"
                inputMode="numeric"
                placeholder="e.g. 482910"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-4 py-3 rounded-xl bg-[#181818] border border-white/15 text-center font-mono text-xl font-bold tracking-[0.25em] text-white placeholder:text-text-muted/50 placeholder:tracking-normal placeholder:text-sm focus:outline-none focus:border-sky-400 transition-colors"
              />
              <button
                type="submit"
                disabled={joinInput.length < 4 || status === 'connecting'}
                className="w-full py-3 px-4 rounded-xl bg-white text-black font-extrabold text-xs sm:text-sm hover:bg-neutral-200 transition-all flex items-center justify-center gap-2 disabled:opacity-40 shadow-lg"
              >
                <span>{status === 'connecting' ? 'Connecting...' : 'Connect P2P Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Collapsible In-Page QR Scanner */}
            <CollapsibleQrScanner
              disabled={status === 'connecting'}
              onScanPin={(pin) => {
                setJoinInput(pin);
                onJoinRoom(pin);
              }}
            />

            <div className="text-[11px] text-text-muted text-center">
              Works on same Wi-Fi &amp; across 4G/5G networks
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

