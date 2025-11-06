"use client";

import { useEffect, useRef, useState } from 'react';

type EncodeState = 'idle' | 'recording' | 'finalizing' | 'done' | 'error';

const DEFAULT_WIDTH = 1280;
const DEFAULT_HEIGHT = 720;

function drawBanana(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, rotation: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.lineWidth = 2;

  // banana body
  const gradient = ctx.createLinearGradient(-40, 0, 40, 0);
  gradient.addColorStop(0, '#fef08a');
  gradient.addColorStop(0.5, '#fde047');
  gradient.addColorStop(1, '#f59e0b');
  ctx.fillStyle = gradient;
  ctx.strokeStyle = '#a16207';

  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-10, -25, 40, -10);
  ctx.quadraticCurveTo(10, 25, -40, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // stem
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(40, -10);
  ctx.lineTo(46, -16);
  ctx.stroke();

  ctx.restore();
}

function drawBananaTree(ctx: CanvasRenderingContext2D, baseX: number, baseY: number, h: number, windPhase: number) {
  // trunk
  ctx.save();
  ctx.strokeStyle = '#854d0e';
  ctx.fillStyle = '#a16207';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.bezierCurveTo(baseX - 20, baseY - h * 0.3, baseX + 10, baseY - h * 0.7, baseX - 5, baseY - h);
  ctx.stroke();

  // leaves
  const leafCount = 6;
  for (let i = 0; i < leafCount; i++) {
    const angle = (-Math.PI / 2) + (i - leafCount / 2) * 0.35 + Math.sin(windPhase + i) * 0.08;
    const len = h * (0.55 + 0.1 * Math.cos(windPhase * 1.2 + i));
    const x2 = baseX + Math.cos(angle) * len;
    const y2 = baseY - h + Math.sin(angle) * len;
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(baseX - 5, baseY - h + 4);
    ctx.quadraticCurveTo((baseX + x2) / 2 + 10, (baseY - h + y2) / 2 - 10, x2, y2);
    ctx.stroke();
    // leaf blade
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(baseX - 5, baseY - h + 4);
    ctx.quadraticCurveTo((baseX + x2) / 2 + 20, (baseY - h + y2) / 2 - 20, x2, y2);
    ctx.quadraticCurveTo((baseX + x2) / 2 - 20, (baseY - h + y2) / 2 + 20, baseX - 5, baseY - h + 4);
    ctx.fill();
  }

  // hanging bananas
  const bunches = 3;
  for (let b = 0; b < bunches; b++) {
    const bx = baseX + 10 + b * 18;
    const by = baseY - h + 20 + b * 10 + Math.sin(windPhase + b) * 6;
    for (let j = 0; j < 3; j++) drawBanana(ctx, bx + j * 10, by + j * 6, 0.35, 0.4);
  }

  ctx.restore();
}

function drawMonkey(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x, y);

  const sway = Math.sin(t * 2) * 4;
  ctx.rotate((sway * Math.PI) / 180);

  // tail
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-10, 20);
  for (let i = 0; i < 6; i++) {
    const px = -10 - i * 12;
    const py = 20 + Math.sin(t * 2 + i * 0.7) * 8 + i * 3;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // body
  ctx.fillStyle = '#a16207';
  ctx.strokeStyle = '#7c2d12';
  ctx.beginPath();
  ctx.ellipse(0, 20, 24, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // head
  ctx.beginPath();
  ctx.fillStyle = '#a16207';
  ctx.arc(0, -8, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // face patch
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(0, -2, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // eyes
  const blink = Math.abs(Math.sin(t * 3)) > 0.2;
  ctx.fillStyle = '#0f172a';
  if (blink) {
    ctx.beginPath(); ctx.arc(-6, -8, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -8, 2.6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -8); ctx.lineTo(-3, -8);
    ctx.moveTo(3, -8); ctx.lineTo(9, -8);
    ctx.stroke();
  }

  // mouth
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI);
  ctx.stroke();

  // arms swinging
  const armSwing = Math.sin(t * 6) * 16;
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(16, 16);
  ctx.lineTo(28 + armSwing * 0.2, 30 + armSwing * 0.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, 16);
  ctx.lineTo(-28 - armSwing * 0.2, 30 - armSwing * 0.1);
  ctx.stroke();

  // legs
  ctx.beginPath(); ctx.moveTo(6, 44); ctx.lineTo(12, 62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 44); ctx.lineTo(-12, 62); ctx.stroke();

  // banana in hand
  drawBanana(ctx, 30 + armSwing * 0.15, 28 + armSwing * 0.1, 0.4, 0.1);

  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#a5f3fc');
  sky.addColorStop(1, '#f0f9ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // sun
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(w * 0.85, h * 0.18, 40, 0, Math.PI * 2);
  ctx.fill();

  // ground
  ctx.fillStyle = '#84cc16';
  ctx.fillRect(0, h * 0.7, w, h * 0.3);

  // trees
  const baseY = h * 0.7;
  for (let i = 0; i < 7; i++) {
    const bx = (i / 6) * w;
    const th = h * (0.25 + 0.1 * Math.sin(i + t * 0.5));
    drawBananaTree(ctx, bx + 60, baseY, th, t + i * 0.6);
  }
}

export default function VideoGenerator() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [width, setWidth] = useState<number>(DEFAULT_WIDTH);
  const [height, setHeight] = useState<number>(DEFAULT_HEIGHT);
  const [fps, setFps] = useState<number>(30);
  const [duration, setDuration] = useState<number>(5);
  const [state, setState] = useState<EncodeState>('idle');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let start = 0;

    const render = (ts: number) => {
      if (!start) start = ts;
      const t = (ts - start) / 1000;
      const w = canvas.width;
      const h = canvas.height;

      drawBackground(ctx, w, h, t);

      // monkey path left->right with bobbing
      const pathX = (t * 120) % (w + 200) - 100; // wrap
      const pathY = h * 0.68 + Math.sin(t * 2) * 10;
      drawMonkey(ctx, pathX, pathY, t);

      // foreground grass
      ctx.fillStyle = '#65a30d';
      for (let i = 0; i < 50; i++) {
        const gx = (i / 49) * w + Math.sin(t * 2 + i) * 4;
        ctx.fillRect(gx, h * 0.7 - 4 + Math.sin(i + t) * 2, 3, 10);
      }

      if (state === 'recording') raf = requestAnimationFrame(render);
      else raf = requestAnimationFrame(render); // keep preview animating
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  const startRecording = async () => {
    setError(null);
    setVideoUrl(null);
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Prefer VP9 then fallback to VP8
    const preferred = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ];

    const mimeType = preferred.find((t) => MediaRecorder.isTypeSupported(t)) || '';

    try {
      const stream = canvas.captureStream(fps);
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 6_000_000 } : { videoBitsPerSecond: 6_000_000 });

      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const stopped = new Promise<void>((resolve, reject) => {
        recorder.onstop = () => resolve();
        recorder.onerror = (ev) => reject(ev);
      });

      setState('recording');
      recorder.start();

      await new Promise((r) => setTimeout(r, duration * 1000));
      setState('finalizing');
      recorder.stop();
      await stopped;

      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      setState('done');
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? 'Kh?ng th? ghi h?nh.');
      setState('error');
    }
  };

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="badge">?? Tr?nh duy?t t?o video ? Kh?ng c?n m?y ch?</div>
          <h1 className="h1">T?o video ch? kh? trong v??n chu?i</h1>
          <div className="sub">Sinh ho?t h?nh 2D v? ghi th?nh video WebM.</div>
        </div>
      </div>

      <div className="controls">
        <label>
          K?ch th??c:
          <select value={`${width}x${height}`} onChange={(e) => {
            const [w, h] = e.target.value.split('x').map(Number);
            setWidth(w); setHeight(h);
          }}>
            <option value="1280x720">1280?720 (HD)</option>
            <option value="1920x1080">1920?1080 (Full HD)</option>
            <option value="854x480">854?480 (SD)</option>
          </select>
        </label>
        <label>
          FPS:
          <select value={fps} onChange={(e) => setFps(parseInt(e.target.value))}>
            <option value={24}>24</option>
            <option value={30}>30</option>
            <option value={60}>60</option>
          </select>
        </label>
        <label>
          Th?i l??ng (gi?y):
          <input type="number" min={2} max={20} value={duration} onChange={(e) => setDuration(parseInt(e.target.value || '5'))} />
        </label>
        <button onClick={startRecording} disabled={state === 'recording' || state === 'finalizing'}>
          {state === 'recording' ? '?ang ghi?' : state === 'finalizing' ? '?ang ho?n t?t?' : 'T?o video'}
        </button>
        {videoUrl && (
          <a className="link" href={videoUrl} download={`khi-vuon-chuoi-${width}x${height}-${fps}fps.webm`}>T?i video</a>
        )}
      </div>

      {error && <div style={{ color: '#b91c1c', marginBottom: 12 }}>L?i: {error}</div>}

      <div className="canvasWrap">
        <canvas ref={canvasRef} width={width} height={height} style={{ width: '100%', height: 'auto', display: 'block', background: '#fff' }} />
      </div>

      <div className="footer">
        Ghi ch?: Video WebM (VP8/VP9) t?o tr?c ti?p t? canvas. M?t s? tr?nh duy?t di ??ng c? th? h?n ch? ghi h?nh.
      </div>
    </div>
  );
}
