import { AvatarExpression, FaceMaskTemplate } from './types';

export interface FaceRigState {
  cx: number;
  cy: number;
  w: number;
  h: number;
  roll: number; // radians
  mouthOpen: number; // 0..1 (hybrid jawOpen + mic)
  blinkLeft: number; // 0..1
  blinkRight: number; // 0..1
  smile: number; // 0..1
  browUp: number; // 0..1
  browDown: number; // 0..1
  mouthPucker: number; // 0..1
  time: number; // seconds
}

export interface PngTuberImages {
  idle?: HTMLImageElement | null;
  talk?: HTMLImageElement | null;
  blink?: HTMLImageElement | null;
}

/**
 * Render Level 2 (2.5D Rigged Lip-Sync Characters) & Level 1 (Custom PNGTuber Talking Avatar)
 * Runs at silky 60 FPS with pure Canvas 2D — zero extra network or model cost.
 */
export function drawLiveAvatar(
  ctx: CanvasRenderingContext2D,
  rig: FaceRigState,
  template: FaceMaskTemplate,
  scale = 1.18,
  expression: AvatarExpression = 'auto',
  pngImages?: PngTuberImages
) {
  const mw = rig.w * scale;
  const mh = rig.h * scale * 1.15;
  const talk = Math.max(0, Math.min(1, rig.mouthOpen));
  const isSpeaking = talk > 0.14;
  const isBlinkingL = rig.blinkLeft > 0.55;
  const isBlinkingR = rig.blinkRight > 0.55;

  // Apply expression override
  const happy = expression === 'happy' || (expression === 'auto' && rig.smile > 0.42);
  const angry = expression === 'angry' || (expression === 'auto' && rig.browDown > 0.45);
  const shocked = expression === 'shocked' || (expression === 'auto' && rig.browUp > 0.55);

  ctx.save();
  ctx.translate(rig.cx, rig.cy);
  ctx.rotate(rig.roll);

  // Subtle speaking bounce
  const bounceY = isSpeaking ? -Math.sin(rig.time * 18) * talk * 5 : Math.sin(rig.time * 2.5) * 1.5;
  ctx.translate(0, bounceY);

  if (template === 'pngtuber-custom') {
    const activeImg =
      (isBlinkingL && isBlinkingR && pngImages?.blink && pngImages.blink.complete && pngImages.blink.naturalWidth > 0
        ? pngImages.blink
        : isSpeaking && pngImages?.talk && pngImages.talk.complete && pngImages.talk.naturalWidth > 0
        ? pngImages.talk
        : pngImages?.idle) || null;

    if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
      const talkStretch = isSpeaking ? 1 + talk * 0.08 : 1;
      const talkSquash = isSpeaking ? 1 - talk * 0.03 : 1;
      ctx.scale(talkSquash, talkStretch);

      const imgAspect = activeImg.naturalWidth / activeImg.naturalHeight;
      let drawW = mw * 1.28;
      let drawH = drawW / imgAspect;
      if (drawH < mh * 1.1) {
        drawH = mh * 1.1;
        drawW = drawH * imgAspect;
      }

      if (isSpeaking) {
        ctx.shadowColor = 'rgba(244, 63, 94, 0.55)';
        ctx.shadowBlur = 18 * talk;
      }
      ctx.drawImage(activeImg, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.shadowBlur = 0;
    }
    ctx.restore();
    return;
  }

  if (template === 'kitsune-fox') {
    // Pointed Fox Ears
    const drawEar = (dir: -1 | 1) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(dir * mw * 0.16, -mh * 0.36);
      ctx.lineTo(dir * mw * 0.44, -mh * 0.72);
      ctx.lineTo(dir * mw * 0.46, -mh * 0.18);
      ctx.closePath();
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();

      // Inner crimson ear
      ctx.beginPath();
      ctx.moveTo(dir * mw * 0.24, -mh * 0.35);
      ctx.lineTo(dir * mw * 0.4, -mh * 0.6);
      ctx.lineTo(dir * mw * 0.41, -mh * 0.25);
      ctx.closePath();
      ctx.fillStyle = '#e11d48';
      ctx.fill();
      ctx.restore();
    };
    drawEar(-1);
    drawEar(1);

    // Mask Base
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -mh * 0.46);
    ctx.bezierCurveTo(mw * 0.54, -mh * 0.44, mw * 0.58, mh * 0.08, mw * 0.22, mh * 0.4);
    ctx.lineTo(0, mh * 0.52 + talk * mh * 0.06);
    ctx.lineTo(-mw * 0.22, mh * 0.4);
    ctx.bezierCurveTo(-mw * 0.58, mh * 0.08, -mw * 0.54, -mh * 0.44, 0, -mh * 0.46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Forehead Kitsune Mark
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -mh * 0.24, mw * 0.08, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -mh * 0.36);
    ctx.lineTo(0, -mh * 0.2);
    ctx.stroke();

    // Cheek stripes
    ctx.lineWidth = 4;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * mw * 0.26, mh * 0.06);
      ctx.lineTo(dir * mw * 0.44, mh * 0.01);
      ctx.moveTo(dir * mw * 0.24, mh * 0.15);
      ctx.lineTo(dir * mw * 0.4, mh * 0.13);
      ctx.stroke();
    });

    // Animated Eyes
    [-1, 1].forEach((dir) => {
      const ex = dir * mw * 0.2;
      const ey = -mh * 0.08;
      const blink = dir === -1 ? isBlinkingL : isBlinkingR;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(angry ? dir * -0.22 : dir * -0.08);
      if (blink || happy) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        if (happy) ctx.arc(0, 2, mw * 0.09, Math.PI * 1.1, Math.PI * 1.9);
        else {
          ctx.moveTo(-mw * 0.1, 0);
          ctx.lineTo(mw * 0.1, 0);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.ellipse(0, 0, mw * 0.1, shocked ? mh * 0.065 : mh * 0.045, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, mw * 0.036, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    });

    // Fox Nose
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-mw * 0.06, mh * 0.13);
    ctx.lineTo(mw * 0.06, mh * 0.13);
    ctx.lineTo(0, mh * 0.2);
    ctx.closePath();
    ctx.fill();

    // Live Lip-Sync Mouth
    const mouthY = mh * 0.29;
    const openH = Math.max(3, talk * mh * 0.16);
    if (talk < 0.08) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-mw * 0.12, mouthY);
      ctx.quadraticCurveTo(-mw * 0.05, mouthY + (happy ? 10 : 4), 0, mouthY - 2);
      ctx.quadraticCurveTo(mw * 0.05, mouthY + (happy ? 10 : 4), mw * 0.12, mouthY);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#881337';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, mouthY + openH * 0.2, mw * (0.11 + talk * 0.05), openH * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tongue highlight
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(0, mouthY + openH * 0.45, mw * 0.07, openH * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (template === 'cyber-samurai') {
    const grad = ctx.createLinearGradient(-mw / 2, -mh / 2, mw / 2, mh / 2);
    grad.addColorStop(0, '#06b6d4');
    grad.addColorStop(0.5, '#8b5cf6');
    grad.addColorStop(1, '#f43f5e');

    // Horns
    [-1, 1].forEach((dir) => {
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dir * mw * 0.22, -mh * 0.36);
      ctx.lineTo(dir * mw * 0.56, -mh * 0.68);
      ctx.lineTo(dir * mw * 0.38, -mh * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Upper Helmet
    ctx.fillStyle = '#09090d';
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-mw * 0.46, -mh * 0.42, mw * 0.92, mh * 0.58, mw * 0.18);
    ctx.fill();
    ctx.stroke();

    // Glowing Eye Visor
    ctx.shadowColor = angry ? '#f43f5e' : '#22d3ee';
    ctx.shadowBlur = 16;
    ctx.fillStyle = angry ? '#f43f5e' : grad;
    [-1, 1].forEach((dir) => {
      const blink = dir === -1 ? isBlinkingL : isBlinkingR;
      const eh = blink ? 4 : shocked ? mh * 0.11 : mh * 0.065;
      ctx.save();
      ctx.translate(dir * mw * 0.2, -mh * 0.12);
      ctx.rotate(angry ? dir * -0.18 : 0);
      ctx.beginPath();
      ctx.roundRect(-mw * 0.15, -eh / 2, mw * 0.3, eh, 8);
      ctx.fill();
      ctx.restore();
    });
    ctx.shadowBlur = 0;

    // Articulated Hinged Cyber Jaw (moves DOWN when talking!)
    const jawDrop = talk * mh * 0.14;
    ctx.save();
    ctx.translate(0, jawDrop);
    ctx.fillStyle = '#11131a';
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-mw * 0.38, mh * 0.14);
    ctx.lineTo(mw * 0.38, mh * 0.14);
    ctx.lineTo(mw * 0.28, mh * 0.48);
    ctx.lineTo(-mw * 0.28, mh * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing voice grill bars
    const barCount = 5;
    for (let i = 0; i < barCount; i++) {
      const bx = -mw * 0.18 + (i / (barCount - 1)) * mw * 0.36;
      const bh = 6 + talk * (14 + Math.sin(rig.time * 24 + i * 1.6) * 10);
      ctx.fillStyle = isSpeaking ? '#22d3ee' : 'rgba(34,211,238,0.35)';
      ctx.fillRect(bx - 4, mh * 0.29 - bh / 2, 8, Math.max(4, bh));
    }
    ctx.restore();

    // Inner mouth glow visible behind jaw when speaking
    if (jawDrop > 4) {
      ctx.fillStyle = 'rgba(34, 211, 238, 0.75)';
      ctx.fillRect(-mw * 0.24, mh * 0.13, mw * 0.48, jawDrop * 0.7);
    }
  } else if (template === 'neon-bot') {
    // Antenna
    const wobble = Math.sin(rig.time * (isSpeaking ? 16 : 3)) * (isSpeaking ? 8 : 3);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -mh * 0.42);
    ctx.lineTo(wobble, -mh * 0.62);
    ctx.stroke();
    ctx.fillStyle = isSpeaking ? '#22d3ee' : '#f43f5e';
    ctx.shadowColor = isSpeaking ? '#22d3ee' : '#f43f5e';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(wobble, -mh * 0.64, mw * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Robot Head Chassis
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-mw * 0.48, -mh * 0.42, mw * 0.96, mh * 0.86, mw * 0.2);
    ctx.fill();
    ctx.stroke();

    // Ear speakers
    [-1, 1].forEach((dir) => {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(dir * mw * 0.48 - (dir === -1 ? 12 : 0), -mh * 0.14, 12, mh * 0.28, 6);
      ctx.fill();
    });

    // Screen Faceplate
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(-mw * 0.39, -mh * 0.32, mw * 0.78, mh * 0.66, mw * 0.12);
    ctx.fill();

    // LED Eyes
    const eyeColor = angry ? '#fb7185' : happy ? '#34d399' : '#38bdf8';
    ctx.strokeStyle = eyeColor;
    ctx.fillStyle = eyeColor;
    ctx.shadowColor = eyeColor;
    ctx.shadowBlur = 16;
    [-1, 1].forEach((dir) => {
      const ex = dir * mw * 0.18;
      const ey = -mh * 0.1;
      const blink = dir === -1 ? isBlinkingL : isBlinkingR;
      if (blink) {
        ctx.fillRect(ex - mw * 0.09, ey - 3, mw * 0.18, 6);
      } else if (happy) {
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - mw * 0.08, ey + 8);
        ctx.lineTo(ex, ey - 10);
        ctx.lineTo(ex + mw * 0.08, ey + 8);
        ctx.stroke();
      } else if (angry) {
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(ex - dir * mw * 0.09, ey - 10);
        ctx.lineTo(ex + dir * mw * 0.09, ey + 8);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(ex, ey, shocked ? mw * 0.1 : mw * 0.075, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // LED Waveform / Equalizer Mouth
    const cols = 7;
    for (let i = 0; i < cols; i++) {
      const norm = (i - (cols - 1) / 2) / ((cols - 1) / 2);
      const bx = norm * mw * 0.24;
      const falloff = 1 - Math.abs(norm) * 0.45;
      const barH = Math.max(
        5,
        (6 + talk * mh * 0.22 * falloff) * (0.75 + 0.25 * Math.sin(rig.time * 26 + i * 1.3))
      );
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.roundRect(bx - 5, mh * 0.16 - barH / 2, 10, barH, 4);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  } else if (template === 'oni-demon') {
    // Curved Gold Horns
    [-1, 1].forEach((dir) => {
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(dir * mw * 0.18, -mh * 0.36);
      ctx.quadraticCurveTo(dir * mw * 0.56, -mh * 0.48, dir * mw * 0.42, -mh * 0.72);
      ctx.quadraticCurveTo(dir * mw * 0.3, -mh * 0.48, dir * mw * 0.34, -mh * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Crimson Face
    const oniGrad = ctx.createRadialGradient(0, -mh * 0.1, mw * 0.1, 0, 0, mw * 0.65);
    oniGrad.addColorStop(0, '#ef4444');
    oniGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = oniGrad;
    ctx.strokeStyle = '#1f0909';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, -mh * 0.02, mw * 0.47, mh * 0.47, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fierce Eyebrows
    ctx.strokeStyle = '#0f0505';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    [-1, 1].forEach((dir) => {
      const browTilt = shocked ? -8 : angry ? 18 : 8;
      ctx.beginPath();
      ctx.moveTo(dir * mw * 0.08, -mh * 0.18 + browTilt * 0.4);
      ctx.lineTo(dir * mw * 0.34, -mh * 0.24 - browTilt * 0.35);
      ctx.stroke();
    });

    // Glowing Gold Eyes
    [-1, 1].forEach((dir) => {
      const blink = dir === -1 ? isBlinkingL : isBlinkingR;
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      if (blink) ctx.fillRect(dir * mw * 0.2 - mw * 0.08, -mh * 0.08, mw * 0.16, 5);
      else {
        ctx.ellipse(dir * mw * 0.2, -mh * 0.09, mw * 0.09, mh * 0.055, dir * -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    });

    // Live Fanged Mouth
    const mouthY = mh * 0.2;
    const openH = Math.max(mh * 0.06, talk * mh * 0.2);
    ctx.fillStyle = '#140505';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-mw * 0.26, mouthY - openH * 0.35, mw * 0.52, openH, 16);
    ctx.fill();
    ctx.stroke();

    // Fangs
    ctx.fillStyle = '#fefce8';
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * mw * 0.16, mouthY - openH * 0.35);
      ctx.lineTo(dir * mw * 0.21, mouthY - openH * 0.35);
      ctx.lineTo(dir * mw * 0.18, mouthY + openH * 0.18);
      ctx.closePath();
      ctx.fill();
      // Lower tusks
      ctx.beginPath();
      ctx.moveTo(dir * mw * 0.19, mouthY + openH * 0.62);
      ctx.lineTo(dir * mw * 0.12, mouthY + openH * 0.62);
      ctx.lineTo(dir * mw * 0.16, mouthY + openH * 0.02);
      ctx.closePath();
      ctx.fill();
    });
  } else if (template === 'glitch-anon') {
    const glitch = isSpeaking ? Math.sin(rig.time * 40) * talk * 5 : 0;

    // RGB glitch echo when speaking
    if (isSpeaking) {
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.ellipse(-glitch, 0, mw * 0.44, mh * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.ellipse(glitch, 0, mw * 0.44, mh * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Matte Ivory Mask
    ctx.fillStyle = '#f1f5f9';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, mw * 0.44, mh * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Animated Brows
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    [-1, 1].forEach((dir) => {
      const lift = shocked ? -10 : angry ? 8 : 0;
      ctx.beginPath();
      ctx.moveTo(dir * mw * 0.08, -mh * 0.19 + (angry ? 8 : 0) + lift);
      ctx.lineTo(dir * mw * 0.28, -mh * 0.21 + lift);
      ctx.stroke();
    });

    // Blinking Eyes
    ctx.fillStyle = '#0f172a';
    [-1, 1].forEach((dir) => {
      const blink = dir === -1 ? isBlinkingL : isBlinkingR;
      if (blink) {
        ctx.fillRect(dir * mw * 0.17 - mw * 0.08, -mh * 0.09, mw * 0.16, 4);
      } else {
        ctx.beginPath();
        ctx.ellipse(dir * mw * 0.17, -mh * 0.09, mw * 0.09, mh * 0.055, dir * -0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Iconic Mustache
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-mw * 0.23, mh * 0.1 + (happy ? -4 : 0));
    ctx.quadraticCurveTo(0, mh * 0.02, mw * 0.23, mh * 0.1 + (happy ? -4 : 0));
    ctx.stroke();

    // Speaking Mouth synced to jawOpen + Mic
    const openH = Math.max(2, talk * mh * 0.14);
    if (talk < 0.09) {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-mw * 0.15, mh * 0.21);
      ctx.quadraticCurveTo(0, mh * (happy ? 0.33 : 0.27), mw * 0.15, mh * 0.21);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(0, mh * 0.22 + openH * 0.2, mw * 0.14, openH * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
