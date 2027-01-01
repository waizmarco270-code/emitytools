/**
 * Generates an in-memory high-energy GTA 6 / gaming live stream video
 * with an integrated Streamer Facecam and Gameplay scene rendered to Canvas.
 * Allows 100% immediate testing of cropping, multi-clip detection, and export.
 */

export function createDemoGamingStream(
  canvas: HTMLCanvasElement,
  onProgress?: (time: number) => void
): {
  start: () => void;
  stop: () => void;
  getVideoBlob: () => Promise<Blob>;
} {
  const ctx = canvas.getContext('2d')!;
  canvas.width = 1280;
  canvas.height = 720;

  let animationFrameId: number;
  let startTime = 0;
  let isRunning = false;

  // Streamer animation state
  let streamerEmotion = 'hype';
  let speechBubbleTimer = 0;

  const renderFrame = (timestamp: number) => {
    if (!startTime) startTime = timestamp;
    const elapsed = (timestamp - startTime) / 1000;

    // 1. GAMEPLAY BACKGROUND (Cyberpunk / GTA Vice City High-Speed Simulation)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 450);
    skyGrad.addColorStop(0, '#090514');
    skyGrad.addColorStop(0.5, '#2e0854');
    skyGrad.addColorStop(1, '#ff2a70');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 1280, 450);

    // Neon Cyber Sun
    ctx.fillStyle = '#ffbe3b';
    ctx.beginPath();
    ctx.arc(640, 260, 90, 0, Math.PI * 2);
    ctx.fill();

    // Horizontal Sun Venetian Blinds
    ctx.fillStyle = '#2e0854';
    for (let i = 0; i < 7; i++) {
      ctx.fillRect(520, 250 + i * 14, 240, 3 + i * 0.8);
    }

    // Distant City Skyline
    ctx.fillStyle = '#110524';
    for (let b = 0; b < 24; b++) {
      const bh = 70 + Math.sin(b * 3.7) * 45;
      const bx = b * 55;
      ctx.fillRect(bx, 450 - bh, 52, bh);
      // Windows
      ctx.fillStyle = (b + Math.floor(elapsed * 2)) % 3 === 0 ? '#00f3ff' : '#ff0077';
      ctx.fillRect(bx + 10, 450 - bh + 15, 6, 8);
      ctx.fillRect(bx + 26, 450 - bh + 15, 6, 8);
      ctx.fillStyle = '#110524';
    }

    // High-Speed Neon Synthwave Grid Highway (Floor)
    const floorGrad = ctx.createLinearGradient(0, 450, 0, 720);
    floorGrad.addColorStop(0, '#15002b');
    floorGrad.addColorStop(1, '#05000c');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 450, 1280, 270);

    // Perspective Highway Lines
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;
    const fovY = 450;
    for (let l = -6; l <= 6; l++) {
      ctx.beginPath();
      ctx.moveTo(640 + l * 20, fovY);
      ctx.lineTo(640 + l * 240, 720);
      ctx.stroke();
    }

    // Moving horizontal grid lines (Simulates high-speed 160 MPH car chase)
    const gridSpeed = (elapsed * 350) % 60;
    for (let g = 0; g < 10; g++) {
      const gy = fovY + Math.pow(g / 9, 2.2) * 270 + (gridSpeed * (g / 9));
      if (gy <= 720) {
        ctx.strokeStyle = `rgba(255, 42, 112, ${0.15 + (g / 9) * 0.7})`;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(1280, gy);
        ctx.stroke();
      }
    }

    // Supercar Chasing Wireframe
    ctx.fillStyle = '#ffffff';
    const carX = 640 + Math.sin(elapsed * 3) * 110;
    const carY = 600;
    // Car body
    ctx.fillStyle = '#ff0055';
    ctx.fillRect(carX - 55, carY, 110, 32);
    ctx.fillStyle = '#00f3ff';
    ctx.fillRect(carX - 40, carY - 20, 80, 22);
    // Tail lights
    ctx.fillStyle = '#ff0000';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 15;
    ctx.fillRect(carX - 50, carY + 8, 22, 10);
    ctx.fillRect(carX + 28, carY + 8, 22, 10);
    ctx.shadowBlur = 0;

    // In-Game HUD: Speedometer & Wanted Stars
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText(`SPEED: ${Math.floor(140 + Math.sin(elapsed * 4) * 25)} MPH`, 60, 680);
    ctx.fillStyle = '#ffbe3b';
    ctx.fillText('★★★★★ WANTED', 60, 645);

    // 2. STREAMER FACECAM OVERLAY IN SOURCE VIDEO (Top-Right of 16:9 stream)
    // Position: x=980, y=40, width=260, height=195 (Classic Streamer Cam location)
    const camX = 980;
    const camY = 40;
    const camW = 260;
    const camH = 195;

    // Facecam Background (Studio / Gamer Room)
    ctx.fillStyle = '#0a0a14';
    ctx.fillRect(camX, camY, camW, camH);

    // Streamer Background LED Strips (Purple & Blue)
    const ledGrad = ctx.createLinearGradient(camX, camY, camX + camW, camY);
    ledGrad.addColorStop(0, 'rgba(139, 92, 246, 0.4)');
    ledGrad.addColorStop(1, 'rgba(6, 182, 212, 0.4)');
    ctx.fillStyle = ledGrad;
    ctx.fillRect(camX, camY, camW, 25);

    // Animated Gamer Avatar / Streamer Figure
    const headX = camX + camW / 2 + Math.sin(elapsed * 5) * 6;
    const headY = camY + 88 + Math.cos(elapsed * 7) * 4;

    // Streamer Shoulders / Hoodie
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(headX, headY + 70, 72, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    // Streamer Head
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.ellipse(headX, headY, 32, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Streamer Gamer Headset
    ctx.fillStyle = '#312e81';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(headX, headY - 8, 38, Math.PI, 0);
    ctx.stroke();
    // Earcups
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(headX - 42, headY - 12, 10, 24);
    ctx.fillRect(headX + 32, headY - 12, 10, 24);

    // Streamer Hair & Cap
    ctx.fillStyle = '#171717';
    ctx.beginPath();
    ctx.arc(headX, headY - 14, 30, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(headX - 28, headY - 18, 56, 10);

    // Animated Mouth (Talking / Screaming / Hype)
    const mouthHeight = 4 + Math.abs(Math.sin(elapsed * 12)) * 14;
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(headX, headY + 16, 9, mouthHeight, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(headX - 10, headY - 2, 3, 0, Math.PI * 2);
    ctx.arc(headX + 10, headY - 2, 3, 0, Math.PI * 2);
    ctx.fill();

    // Mic Boom Arm
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(headX - 40, headY + 15);
    ctx.lineTo(headX - 8, headY + 22);
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(headX - 6, headY + 22, 6, 0, Math.PI * 2);
    ctx.fill();

    // Cam Frame Border
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 3;
    ctx.strokeRect(camX, camY, camW, camH);

    // Streamer LIVE Label on Cam
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(camX + 10, camY + 10, 48, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('● LIVE', camX + 16, camY + 23);

    // Streamer Name
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(camX + 10, camY + camH - 26, 120, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('SPEED_RAGE_99', camX + 16, camY + camH - 13);

    if (onProgress) {
      onProgress(elapsed);
    }

    if (isRunning) {
      animationFrameId = requestAnimationFrame(renderFrame);
    }
  };

  return {
    start: () => {
      isRunning = true;
      startTime = 0;
      animationFrameId = requestAnimationFrame(renderFrame);
    },
    stop: () => {
      isRunning = false;
      cancelAnimationFrame(animationFrameId);
    },
    getVideoBlob: async () => {
      return new Promise<Blob>((resolve) => {
        const stream = canvas.captureStream(30);
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        const chunks: Blob[] = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };
        mediaRecorder.onstop = () => {
          resolve(new Blob(chunks, { type: 'video/webm' }));
        };

        mediaRecorder.start();
        setTimeout(() => {
          mediaRecorder.stop();
        }, 15000); // 15 sec demo capture
      });
    },
  };
}

