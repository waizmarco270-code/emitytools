import React, { useMemo } from 'react';

export const BackgroundSmoke: React.FC = () => {
  // Generate random drifting micro-motes of light for luxury stardust/smoke motes
  const particles = useMemo(() => {
    return Array.from({ length: 16 }).map((_, i) => ({
      id: i,
      left: `${(i * 6.25 + 3.125) % 100}%`,
      size: `${2 + (i % 3)}px`,
      duration: `${18 + (i % 12)}s`,
      delay: `${-(i * 1.8)}s`,
      opacity: 0.15 + ((i % 5) * 0.05),
    }));
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none"
      style={{ contain: 'strict' }}
    >
      {/* 1. Base dark background gradient */}
      <div className="absolute inset-0 bg-[#080808]" />

      {/* 2. Top-center Primary Platinum/White Smoke Cloud */}
      <div
        className="smoke-orb animate-smoke-1 w-[720px] h-[640px] -top-40 left-1/2 -translate-x-1/2"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.06) 0%, rgba(200, 210, 230, 0.03) 40%, rgba(0, 0, 0, 0) 70%)',
          filter: 'blur(110px)',
        }}
      />

      {/* 3. Violet / Purple Atmospheric Smoke Plume (WaizCipher & Creative resonance) */}
      <div
        className="smoke-orb animate-smoke-2 w-[850px] h-[750px] top-1/4 -left-48"
        style={{
          background: 'radial-gradient(circle at 45% 45%, rgba(139, 92, 246, 0.055) 0%, rgba(99, 102, 241, 0.025) 45%, rgba(0, 0, 0, 0) 70%)',
          filter: 'blur(130px)',
        }}
      />

      {/* 4. Cyan / Sapphire Cold Mist Cloud (Image tools & Technology resonance) */}
      <div
        className="smoke-orb animate-smoke-3 w-[800px] h-[700px] top-1/3 -right-40"
        style={{
          background: 'radial-gradient(circle at 55% 50%, rgba(6, 182, 212, 0.045) 0%, rgba(59, 130, 246, 0.025) 45%, rgba(0, 0, 0, 0) 70%)',
          filter: 'blur(120px)',
        }}
      />

      {/* 5. Emerald / Mint Deep Mist Cloud (QR & Financial Tools resonance) */}
      <div
        className="smoke-orb animate-smoke-4 w-[900px] h-[650px] -bottom-32 left-1/4"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.035) 0%, rgba(20, 184, 166, 0.02) 50%, rgba(0, 0, 0, 0) 75%)',
          filter: 'blur(140px)',
        }}
      />

      {/* 6. Subtle Radial Vignette to keep focus sharp on content */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 90% 80% at 50% 20%, rgba(0, 0, 0, 0) 40%, rgba(8, 8, 8, 0.65) 85%, #080808 100%)',
        }}
      />

      {/* 7. Fine SVG Noise/Film Grain Texture for tactile luxury mist */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.035] mix-blend-overlay pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="mist-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#mist-noise)" />
      </svg>

      {/* 8. Micro ambient stardust motes floating gently upward */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full bg-white shadow-sm"
            style={{
              left: p.left,
              bottom: 0,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animation: `floatParticle ${p.duration} linear infinite`,
              animationDelay: p.delay,
              boxShadow: '0 0 4px rgba(255, 255, 255, 0.6)',
            }}
          />
        ))}
      </div>
    </div>
  );
};
