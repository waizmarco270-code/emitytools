'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import { playLampClick } from '../../utils/audioEffects';
import { Volume2, VolumeX, Sparkles, Power, ArrowDown } from 'lucide-react';

interface InteractiveLampProps {
  isOn: boolean;
  onToggle: (newState: boolean) => void;
  className?: string;
  isSoundMuted?: boolean;
  onMuteToggle?: () => void;
}

const PULL_THRESHOLD = 38; // pixels of drag to trigger switch
const MAX_PULL = 68; // maximum downward drag

export const InteractiveLamp: React.FC<InteractiveLampProps> = ({
  isOn,
  onToggle,
  className = '',
  isSoundMuted = false,
  onMuteToggle,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isPastThreshold, setIsPastThreshold] = useState(false);
  const [flickerActive, setFlickerActive] = useState(false);
  const [cordOffsetY, setCordOffsetY] = useState(0);

  // Framer motion spring for cord drag & elastic recoil
  const cordY = useMotionValue(0);
  const springCordY = useSpring(cordY, {
    stiffness: 480,
    damping: 24,
    mass: 0.7,
  });

  useMotionValueEvent(springCordY, 'change', (latest) => {
    setCordOffsetY(latest);
  });

  const startYRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const isAnimatingClickRef = useRef(false);

  // Electrical micro-flicker on ignition (180ms)
  useEffect(() => {
    if (isOn) {
      setFlickerActive(true);
      const timer = setTimeout(() => {
        setFlickerActive(false);
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [isOn]);

  const handleToggle = useCallback(
    (toState: boolean) => {
      if (!isSoundMuted) {
        playLampClick(toState);
      }
      onToggle(toState);
    },
    [isSoundMuted, onToggle]
  );

  // Mouse & Touch Pointer Drag Handlers
  const handlePointerDown = (e: React.PointerEvent<SVGGElement | HTMLDivElement>) => {
    if (isAnimatingClickRef.current) return;
    pointerIdRef.current = e.pointerId;
    startYRef.current = e.clientY;
    setIsDragging(true);
    setIsPastThreshold(false);
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      // Fallback
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGGElement | HTMLDivElement>) => {
    if (!isDragging) return;
    const delta = Math.max(0, e.clientY - startYRef.current);
    const damped = Math.min(MAX_PULL, delta * 0.78);
    cordY.set(damped);

    const past = damped >= PULL_THRESHOLD;
    if (past !== isPastThreshold) {
      setIsPastThreshold(past);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGGElement | HTMLDivElement>) => {
    if (!isDragging) return;
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    const currentY = cordY.get();
    const shouldToggle = currentY >= PULL_THRESHOLD || isPastThreshold;

    if (shouldToggle) {
      handleToggle(!isOn);
    }

    cordY.set(0);
    setIsDragging(false);
    setIsPastThreshold(false);
    pointerIdRef.current = null;
  };

  // Direct Tap / Click Animation
  const triggerAnimatedClick = () => {
    if (isAnimatingClickRef.current) return;
    isAnimatingClickRef.current = true;

    cordY.set(PULL_THRESHOLD + 12);
    setIsPastThreshold(true);

    setTimeout(() => {
      handleToggle(!isOn);
      cordY.set(0);
      setIsPastThreshold(false);
      setTimeout(() => {
        isAnimatingClickRef.current = false;
      }, 220);
    }, 110);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      triggerAnimatedClick();
    }
  };

  // Cord coordinates
  const cordOriginX = 312;
  const cordOriginY = 118;
  const cordRestingFobY = 184;

  return (
    <div className={`relative w-full flex flex-col items-center select-none ${className}`}>
      {/* Top Controls Bar (Discreet Power Status & Sound Toggle) */}
      <div className="w-full max-w-md flex items-center justify-between px-3 py-1 text-xs z-30 mb-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleToggle(!isOn)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] text-text-secondary hover:text-white transition-all"
            title="Toggle lamp switch"
          >
            <Power className={`w-3 h-3 ${isOn ? 'text-emerald-400' : 'text-text-muted'}`} />
            <span>Desk Light: <strong className={isOn ? 'text-white' : 'text-text-muted'}>{isOn ? 'ON' : 'OFF'}</strong></span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onMuteToggle && (
            <button
              type="button"
              onClick={onMuteToggle}
              className="p-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-text-muted hover:text-white transition-all"
              title={isSoundMuted ? 'Unmute sound' : 'Mute sound'}
              aria-label={isSoundMuted ? 'Unmute sound' : 'Mute sound'}
            >
              {isSoundMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-text-secondary" />}
            </button>
          )}
        </div>
      </div>

      {/* SVG LAMP STAGE */}
      <div className="relative w-full max-w-[500px] h-[190px] flex items-center justify-center">
        <svg
          viewBox="0 0 500 220"
          className="w-full h-full overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            {/* Dark Metallic Finish for Shade Exterior */}
            <linearGradient id="shadeExteriorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#121216" />
              <stop offset="20%" stopColor="#22222a" />
              <stop offset="50%" stopColor="#18181f" />
              <stop offset="80%" stopColor="#2c2c36" />
              <stop offset="100%" stopColor="#111115" />
            </linearGradient>

            {/* Brushed Platinum Shade Interior Reflector */}
            <radialGradient id="shadeInteriorGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={isOn ? '#ffffff' : '#2e2e36'} />
              <stop offset="50%" stopColor={isOn ? '#fff9e8' : '#1e1e24'} />
              <stop offset="100%" stopColor={isOn ? '#edd8b6' : '#141418'} />
            </radialGradient>

            {/* Arm & Mount Metallic Gradient */}
            <linearGradient id="mountMetalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e1e24" />
              <stop offset="50%" stopColor="#4b4b58" />
              <stop offset="100%" stopColor="#18181e" />
            </linearGradient>

            {/* Knurled Collar Accent */}
            <linearGradient id="collarAccentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>

            {/* Pull Fob Cylindrical Handle Gradient */}
            <linearGradient id="fobMetallicGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="30%" stopColor="#f1f5f9" />
              <stop offset="70%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>

            {/* Volumetric Conical Light Beam Gradient */}
            <linearGradient id="volumetricBeamGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="25%" stopColor="#fff8e7" stopOpacity="0.25" />
              <stop offset="65%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="95%" stopColor="#ffffff" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
            </linearGradient>

            {/* Bulb Glow Filter */}
            <filter id="bulbGlowBloom" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b1" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b2" />
              <feMerge>
                <feMergeNode in="b2" />
                <feMergeNode in="b1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Beam Soft Blur Filter */}
            <filter id="beamBlurEffect" x="-20%" y="-10%" width="140%" height="130%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>

          {/* VOLUMETRIC CONICAL LIGHT BEAM (Rendered behind lamp body) */}
          <g
            className="transition-opacity duration-500 ease-out"
            style={{
              opacity: isOn ? (flickerActive ? 0.72 : 1) : 0,
              pointerEvents: 'none',
            }}
          >
            {/* Outer Volumetric Spread Cone */}
            <polygon
              points="160,118 340,118 470,320 30,320"
              fill="url(#volumetricBeamGrad)"
              filter="url(#beamBlurEffect)"
            />
            {/* Core Bright Beam */}
            <polygon
              points="190,118 310,118 410,320 90,320"
              fill="url(#volumetricBeamGrad)"
              opacity="0.7"
            />
          </g>

          {/* TOP CEILING MOUNT & SUSPENSION STEM */}
          <g id="lamp-ceiling-mount">
            {/* Ceiling Flange Plate */}
            <rect x="228" y="0" width="44" height="6" rx="2" fill="url(#mountMetalGrad)" />
            {/* Stem Rods */}
            <line x1="247" y1="6" x2="247" y2="52" stroke="url(#mountMetalGrad)" strokeWidth="3" />
            <line x1="253" y1="6" x2="253" y2="52" stroke="url(#mountMetalGrad)" strokeWidth="3" />
            {/* Knurled Collar Joint */}
            <rect x="242" y="52" width="16" height="10" rx="2" fill="url(#collarAccentGrad)" />
            <line x1="242" y1="55" x2="258" y2="55" stroke="#1c1917" strokeWidth="1" />
            <line x1="242" y1="58" x2="258" y2="58" stroke="#1c1917" strokeWidth="1" />
          </g>

          {/* SOLID CONICAL LAMP SHADE */}
          <g id="lamp-shade-body">
            {/* Top Collar Cap */}
            <rect x="240" y="62" width="20" height="7" rx="1.5" fill="url(#mountMetalGrad)" />

            {/* Flared Solid Cone Body */}
            <path
              d="M 241 69 C 241 78, 160 112, 160 118 C 160 123, 175 126, 250 126 C 325 126, 340 123, 340 118 C 340 112, 259 78, 259 69 Z"
              fill="url(#shadeExteriorGrad)"
              stroke="#383842"
              strokeWidth="1.2"
            />

            {/* Specular Edge Highlight on Shade Rim */}
            <path
              d="M 160 118 C 185 126, 315 126, 340 118"
              fill="none"
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth="1.2"
            />

            {/* Recessed Interior Reflector Under Shade */}
            <ellipse
              cx="250"
              cy="118"
              rx="88"
              ry="10"
              fill="url(#shadeInteriorGrad)"
              stroke={isOn ? '#ffd580' : '#232328'}
              strokeWidth="1"
            />

            {/* Designer Bulb Element */}
            <g id="lamp-bulb" filter={isOn ? 'url(#bulbGlowBloom)' : undefined}>
              <ellipse
                cx="250"
                cy="117"
                rx={isOn ? 17 : 13}
                ry={isOn ? 11 : 9}
                fill={isOn ? '#ffffff' : '#1e1e24'}
                stroke={isOn ? '#fff2b2' : '#33333d'}
                strokeWidth={isOn ? 1.5 : 1}
              />
              {isOn && (
                <>
                  <circle cx="250" cy="116" r="7" fill="#ffffff" />
                  <path
                    d="M 245 117 Q 250 110 255 117"
                    fill="none"
                    stroke="#ffbe3b"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </>
              )}
            </g>
          </g>

          {/* Cord Socket Outlet on Shade Rim */}
          <circle cx={cordOriginX} cy={cordOriginY} r="3.5" fill="url(#collarAccentGrad)" />
          <circle cx={cordOriginX} cy={cordOriginY} r="1.5" fill="#18181e" />
        </svg>

        {/* DRAGGABLE PULL CORD LAYER */}
        <div className="absolute inset-0 pointer-events-none">
          <svg viewBox="0 0 500 220" className="w-full h-full overflow-visible pointer-events-none">
            {/* Dynamic Beaded Chain */}
            <line
              x1={cordOriginX}
              y1={cordOriginY}
              x2={cordOriginX}
              y2={cordRestingFobY + cordOffsetY}
              stroke="#94a3b8"
              strokeWidth="2"
              strokeDasharray="2.5 4"
              strokeLinecap="round"
            />

            {/* Draggable Fob Handle */}
            <motion.g
              id="center-pull-fob"
              tabIndex={0}
              role="switch"
              aria-checked={isOn}
              aria-label="Desk lamp pull switch cord. Drag down or press Enter to toggle light."
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={handleKeyDown}
              onClick={triggerAnimatedClick}
              style={{
                y: springCordY,
                cursor: isDragging ? 'grabbing' : 'grab',
                outline: 'none',
                touchAction: 'none',
              }}
              className="pointer-events-auto group focus-visible:outline-none"
            >
              {/* Invisible Generous Touch / Click Hitbox */}
              <rect
                x={cordOriginX - 26}
                y={cordRestingFobY - 14}
                width="52"
                height="56"
                fill="transparent"
                className="cursor-pointer"
              />

              {/* Luminous Pulsing Aura in the Dark (Calls out to user in blackout) */}
              {!isOn && !isDragging && (
                <circle
                  cx={cordOriginX}
                  cy={cordRestingFobY + 12}
                  r="18"
                  className="animate-ping opacity-40"
                  fill="#ffffff"
                />
              )}

              {/* Green Threshold Glow when ready to trigger */}
              {isPastThreshold && (
                <circle
                  cx={cordOriginX}
                  cy={cordRestingFobY + 12}
                  r="16"
                  fill="rgba(52, 211, 153, 0.45)"
                  filter="url(#bulbGlowBloom)"
                />
              )}

              {/* Focus Ring for Keyboard Navigation */}
              <circle
                cx={cordOriginX}
                cy={cordRestingFobY + 12}
                r="15"
                fill="none"
                stroke="rgba(255, 255, 255, 0.5)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                className="opacity-0 group-focus:opacity-100 transition-opacity"
              />

              {/* Top Attachment Bead */}
              <circle cx={cordOriginX} cy={cordRestingFobY} r="3" fill="#cbd5e1" />

              {/* Cylindrical Knurled Body */}
              <rect
                x={cordOriginX - 6.5}
                y={cordRestingFobY + 3}
                width="13"
                height="20"
                rx="5"
                fill="url(#fobMetallicGrad)"
                stroke={isPastThreshold ? '#34d399' : '#64748b'}
                strokeWidth="1"
              />

              {/* Knurls */}
              <line
                x1={cordOriginX - 4}
                y1={cordRestingFobY + 8}
                x2={cordOriginX + 4}
                y2={cordRestingFobY + 8}
                stroke="#1e293b"
                strokeWidth="1"
              />
              <line
                x1={cordOriginX - 4}
                y1={cordRestingFobY + 12}
                x2={cordOriginX + 4}
                y2={cordRestingFobY + 12}
                stroke="#1e293b"
                strokeWidth="1"
              />
              <line
                x1={cordOriginX - 4}
                y1={cordRestingFobY + 16}
                x2={cordOriginX + 4}
                y2={cordRestingFobY + 16}
                stroke="#1e293b"
                strokeWidth="1"
              />

              {/* Bottom Drop Bead */}
              <circle cx={cordOriginX} cy={cordRestingFobY + 25} r="2.5" fill="#94a3b8" />
            </motion.g>
          </svg>
        </div>

        {/* FLOATING INTERACTIVE CALLOUT HINT */}
        <div
          className="absolute pointer-events-none"
          style={{
            left: 'calc(50% + 72px)',
            top: '160px',
          }}
        >
          <AnimatePresence mode="wait">
            {!isOn && !isDragging && (
              <motion.div
                key="blackout-hint"
                initial={{ opacity: 0, x: -6, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -4 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.12] backdrop-blur-md border border-white/[0.2] text-xs font-medium text-white shadow-2xl whitespace-nowrap pointer-events-auto cursor-pointer"
                onClick={triggerAnimatedClick}
              >
                <motion.span
                  animate={{ y: [0, 3, 0] }}
                  transition={{ repeat: Infinity, duration: 1.3, ease: 'easeInOut' }}
                  className="text-amber-300 font-bold"
                >
                  ↓
                </motion.span>
                <span>Pull cord to illuminate workspace</span>
              </motion.div>
            )}

            {isDragging && (
              <motion.div
                key="drag-hint"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide uppercase whitespace-nowrap shadow-lg ${
                  isPastThreshold
                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                    : 'bg-white/15 text-white border border-white/25'
                }`}
              >
                {isPastThreshold ? '✓ Release to switch' : 'Pull down...'}
              </motion.div>
            )}

            {isOn && !isDragging && (
              <motion.div
                key="on-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.9, 0] }}
                transition={{ duration: 2.8, delay: 0.4, times: [0, 0.3, 1] }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/[0.1] text-[11px] text-text-muted whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Workspace Illuminated</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
