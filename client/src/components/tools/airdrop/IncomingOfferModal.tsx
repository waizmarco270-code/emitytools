'use client';

import React, { useState } from 'react';
import { Download, X, Lock, FileText, ShieldCheck } from 'lucide-react';
import { IncomingTransferOffer } from './types';

interface IncomingOfferModalProps {
  offer: IncomingTransferOffer | null;
  onAccept: (pin?: string) => void;
  onDecline: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export const IncomingOfferModal: React.FC<IncomingOfferModalProps> = ({
  offer,
  onAccept,
  onDecline,
}) => {
  const [pinAttempt, setPinAttempt] = useState('');

  if (!offer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 shadow-[0_0_60px_rgba(56,189,248,0.2)] flex flex-col gap-5 animate-slide-up">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-sky-500/20 text-sky-300 border border-sky-500/30 animate-pulse">
              <Download className="w-5 h-5" />
            </span>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-sky-300 font-bold">
                Incoming AirDrop
              </span>
              <h3 className="text-base font-extrabold text-white">
                {offer.senderName} wants to share
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onDecline}
            className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/10"
            aria-label="Decline transfer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* File Preview List */}
        <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
          {offer.files.map((f) => (
            <div
              key={f.id}
              className="p-2.5 rounded-xl bg-[#0b0b0e] border border-white/[0.08] flex items-center gap-3"
            >
              {f.thumbnailUrl ? (
                <img
                  src={f.thumbnailUrl}
                  alt={f.name}
                  className="w-11 h-11 rounded-lg object-cover border border-white/10 flex-shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-lg bg-surface flex items-center justify-center text-sky-300 flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{f.name}</p>
                <p className="text-[11px] text-text-muted font-mono">{formatBytes(f.size)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs px-1 text-text-secondary">
          <span>
            {offer.files.length} {offer.files.length === 1 ? 'file' : 'files'}
          </span>
          <span className="font-mono font-bold text-white">Total: {formatBytes(offer.totalSize)}</span>
        </div>

        {/* Optional PIN Verification */}
        {offer.requirePin && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col gap-2">
            <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>Sender locked this transfer with a PIN:</span>
            </label>
            <input
              type="password"
              placeholder="Enter transfer PIN..."
              value={pinAttempt}
              onChange={(e) => setPinAttempt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#181818] border border-white/15 text-white text-xs focus:outline-none focus:border-amber-400"
            />
          </div>
        )}

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onDecline}
            className="py-3 px-4 rounded-xl bg-surface hover:bg-white/10 text-text-secondary hover:text-white border border-white/10 font-bold text-xs sm:text-sm transition-all"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => {
              onAccept(pinAttempt);
              setPinAttempt('');
            }}
            disabled={offer.requirePin && !pinAttempt.trim()}
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 text-black font-extrabold text-xs sm:text-sm transition-all shadow-lg disabled:opacity-40"
          >
            Accept &amp; Save
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[10px] text-text-muted">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Direct P2P • Encrypted end-to-end</span>
        </div>
      </div>
    </div>
  );
};

