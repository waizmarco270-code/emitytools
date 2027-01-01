'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Smartphone, Copy, Check, Wifi, RefreshCw } from 'lucide-react';

interface MobileCamModalProps {
  isOpen: boolean;
  pin: string;
  bridgeStatus: string;
  onRefreshPin: () => void;
  onClose: () => void;
}

export const MobileCamModal: React.FC<MobileCamModalProps> = ({
  isOpen,
  pin,
  bridgeStatus,
  onRefreshPin,
  onClose,
}) => {
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/tools/webcam-recorder?cam=${pin}` : '';

  useEffect(() => {
    if (!isOpen || !pin || typeof window === 'undefined') return;
    QRCode.toDataURL(shareUrl, {
      width: 220,
      margin: 2,
      color: { dark: '#ffffff', light: '#111214' },
    })
      .then(setQrUrl)
      .catch(() => {});
  }, [isOpen, pin, shareUrl]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-[#111214] border border-white/15 p-6 shadow-2xl flex flex-col items-center text-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-extrabold text-white">
            <Smartphone className="w-4 h-4 text-rose-400" />
            <span>Connect Mobile Camera</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-surface text-text-muted hover:text-white border border-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-text-secondary">
          Scan this QR code with your phone to stream its crisp HD camera directly to this PC via encrypted WebRTC — no app needed!
        </p>

        {qrUrl && (
          <div className="p-2.5 rounded-2xl bg-[#111214] border border-white/15 shadow-lg">
            <img src={qrUrl} alt="Mobile Cam QR" className="w-44 h-44 rounded-xl" />
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="px-4 py-1.5 rounded-xl bg-surface border border-white/15 font-mono text-lg font-black tracking-[0.22em] text-white">
            {pin}
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(shareUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="p-2 rounded-xl bg-surface hover:bg-white/10 border border-white/10 text-white"
            title="Copy mobile camera link"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onRefreshPin}
            className="p-2 rounded-xl bg-surface hover:bg-white/10 border border-white/10 text-text-muted hover:text-white"
            title="New PIN"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono px-3 py-1 rounded-full bg-white/5 border border-white/10 text-text-secondary">
          <Wifi className={`w-3.5 h-3.5 ${bridgeStatus === 'connected' ? 'text-emerald-400' : 'text-rose-400 animate-pulse'}`} />
          <span>
            {bridgeStatus === 'connected'
              ? 'Mobile Camera Connected!'
              : bridgeStatus === 'connecting'
              ? 'Establishing P2P Video...'
              : 'Waiting for phone camera...'}
          </span>
        </div>

        <p className="text-[10px] text-text-muted">
          Note: Phone browsers require HTTPS (or localhost) for camera permissions.
        </p>
      </div>
    </div>
  );
};
