'use client';

import React, { useEffect, useRef } from 'react';

interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  maxAlpha: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
}

export const BackgroundSmoke: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Color palette for luxury smoke wisps
    const smokeColors = [
      'rgba(240, 240, 255, ',   // Luminous Platinum
      'rgba(165, 180, 252, ',   // Soft Indigo
      'rgba(139, 92, 246, ',    // Violet / WaizCipher
      'rgba(6, 182, 212, ',     // Cyan cold mist
      'rgba(20, 184, 166, ',    // Teal aura
    ];

    const particles: SmokeParticle[] = [];
    const maxParticles = 45;

    // Track mouse for interactive smoke turbulence
    let mouseX = width / 2;
    let mouseY = height / 3;
    let isMouseMoving = false;
    let mouseTimeout: ReturnType<typeof setTimeout>;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      isMouseMoving = true;
      clearTimeout(mouseTimeout);
      mouseTimeout = setTimeout(() => {
        isMouseMoving = false;
      }, 500);

      // Spawn reactive smoke wisp on mouse movement
      if (Math.random() < 0.6 && particles.length < maxParticles + 15) {
        spawnParticle(mouseX + (Math.random() - 0.5) * 40, mouseY + (Math.random() - 0.5) * 40, true);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    function spawnParticle(startX?: number, startY?: number, fromMouse = false) {
      const color = smokeColors[Math.floor(Math.random() * smokeColors.length)];
      const maxLife = fromMouse ? 120 + Math.random() * 80 : 200 + Math.random() * 160;
      const maxRadius = fromMouse ? 100 + Math.random() * 120 : 160 + Math.random() * 220;

      particles.push({
        x: startX ?? Math.random() * width,
        y: startY ?? height + 60 + Math.random() * 80,
        vx: (Math.random() - 0.5) * (fromMouse ? 1.6 : 0.8),
        vy: fromMouse ? -(Math.random() * 1.5 + 0.5) : -(Math.random() * 0.9 + 0.4),
        radius: 20 + Math.random() * 30,
        maxRadius,
        alpha: 0,
        maxAlpha: fromMouse ? 0.35 + Math.random() * 0.25 : 0.22 + Math.random() * 0.28,
        life: 0,
        maxLife,
        color,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.012,
      });
    }

    // Pre-populate particles across screen
    for (let i = 0; i < maxParticles; i++) {
      const pColor = smokeColors[Math.floor(Math.random() * smokeColors.length)];
      const maxLife = 220 + Math.random() * 140;
      const initialLife = Math.random() * maxLife;
      const progress = initialLife / maxLife;

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -(Math.random() * 0.8 + 0.4),
        radius: 40 + progress * 200,
        maxRadius: 180 + Math.random() * 200,
        alpha: Math.sin(progress * Math.PI) * 0.3,
        maxAlpha: 0.22 + Math.random() * 0.28,
        life: initialLife,
        maxLife,
        color: pColor,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.012,
      });
    }

    let tick = 0;

    const render = () => {
      tick++;
      ctx.clearRect(0, 0, width, height);

      // Periodically spawn new rising ambient smoke
      if (particles.length < maxParticles && tick % 14 === 0) {
        spawnParticle(Math.random() * width, height + 80);
      }

      // Update & render smoke particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        // Smooth growth and sinusoidal fade in / fade out
        const progress = p.life / p.maxLife;
        p.radius = 30 + Math.sin(progress * Math.PI * 0.8) * p.maxRadius;
        p.alpha = Math.sin(progress * Math.PI) * p.maxAlpha;

        // Wave physics: gentle horizontal curl
        p.x += p.vx + Math.sin(tick * 0.018 + p.life * 0.02) * 0.7;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        // Subtle attraction to mouse if nearby
        if (isMouseMoving) {
          const dx = mouseX - p.x;
          const dy = mouseY - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 260 && dist > 10) {
            p.vx += (dx / dist) * 0.06;
            p.vy += (dy / dist) * 0.06;
          }
        }

        // Draw feathered volumetric smoke puff
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.radius);
        gradient.addColorStop(0, `${p.color}${p.alpha})`);
        gradient.addColorStop(0.35, `${p.color}${p.alpha * 0.65})`);
        gradient.addColorStop(0.7, `${p.color}${p.alpha * 0.2})`);
        gradient.addColorStop(1, `${p.color}0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(mouseTimeout);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
    >
      {/* 1. Base dark background */}
      <div className="absolute inset-0 bg-[#080808]" />

      {/* 2. Large Volumetric Ambient Smoke Plumes (CSS keyframe drift) */}
      <div
        className="smoke-orb animate-smoke-1 w-[800px] h-[650px] -top-32 left-1/2 -translate-x-1/2"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.22) 0%, rgba(180, 200, 240, 0.12) 35%, rgba(0, 0, 0, 0) 70%)',
          filter: 'blur(90px)',
          opacity: 0.85,
        }}
      />

      <div
        className="smoke-orb animate-smoke-2 w-[850px] h-[750px] top-1/4 -left-40"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, rgba(139, 92, 246, 0.26) 0%, rgba(99, 102, 241, 0.12) 45%, rgba(0, 0, 0, 0) 70%)',
          filter: 'blur(100px)',
          opacity: 0.9,
        }}
      />

      <div
        className="smoke-orb animate-smoke-3 w-[820px] h-[720px] top-1/3 -right-40"
        style={{
          background:
            'radial-gradient(circle at 55% 50%, rgba(6, 182, 212, 0.24) 0%, rgba(59, 130, 246, 0.12) 45%, rgba(0, 0, 0, 0) 70%)',
          filter: 'blur(100px)',
          opacity: 0.85,
        }}
      />

      <div
        className="smoke-orb animate-smoke-4 w-[900px] h-[650px] bottom-10 left-1/4"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.18) 0%, rgba(20, 184, 166, 0.08) 50%, rgba(0, 0, 0, 0) 75%)',
          filter: 'blur(110px)',
          opacity: 0.8,
        }}
      />

      {/* 3. Interactive Real-Time Fluid Smoke Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none opacity-90"
        style={{ mixBlendMode: 'screen' }}
      />

      {/* 4. Fine film grain & vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 95% 85% at 50% 25%, rgba(8, 8, 8, 0.05) 30%, rgba(8, 8, 8, 0.55) 80%, rgba(8, 8, 8, 0.92) 100%)',
        }}
      />
    </div>
  );
};
