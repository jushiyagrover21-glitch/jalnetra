// ============================================================
// JALNETRA — SonarCanvas
// Synthetic sonar image renderer via HTML Canvas
// All content generated procedurally from candidateId seed
// ============================================================

import React, { useRef, useEffect, useCallback } from 'react';

export interface SonarCanvasProps {
  candidateId: string;
  width: number;
  height: number;
  mode: 'raw' | 'corrected' | 'overlay' | 'heatmap';
  showBoxes: boolean;
  brightness?: number; // 0–200, default 100
  contrast?: number;   // 0–200, default 100
}

// ---- Seeded PRNG -------------------------------------------------
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromId(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = (Math.imul(h, 0x01000193)) >>> 0;
  }
  return h;
}

// ---- Simple value noise (2D) ------------------------------------
function makeNoise(rand: () => number, size: number): Float32Array {
  const arr = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) arr[i] = rand();
  return arr;
}

function sampleNoise(arr: Float32Array, size: number, x: number, y: number): number {
  const ix = Math.floor(x) & (size - 1);
  const iy = Math.floor(y) & (size - 1);
  const fx = x - Math.floor(x);
  const fy = y - Math.floor(y);
  const ix1 = (ix + 1) & (size - 1);
  const iy1 = (iy + 1) & (size - 1);
  const a = arr[iy * size + ix];
  const b = arr[iy * size + ix1];
  const c = arr[iy1 * size + ix];
  const d = arr[iy1 * size + ix1];
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fractalNoise(arr: Float32Array, size: number, x: number, y: number, octaves: number = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  let max = 0;
  for (let o = 0; o < octaves; o++) {
    val += sampleNoise(arr, size, x * freq, y * freq) * amp;
    max += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return val / max;
}

// ---- Main drawing routine ---------------------------------------
function drawSonar(canvas: HTMLCanvasElement, props: SonarCanvasProps): void {
  const { candidateId, width, height, mode, showBoxes, brightness = 100, contrast = 100 } = props;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = width;
  canvas.height = height;

  const seed = seedFromId(candidateId);
  const rand = mulberry32(seed);

  const NOISE_SIZE = 64;
  const noiseBase   = makeNoise(rand, NOISE_SIZE);
  const noiseDetail = makeNoise(rand, NOISE_SIZE);
  const noiseFine   = makeNoise(rand, NOISE_SIZE);

  const r2 = mulberry32(seed ^ 0xdeadbeef);
  const side = r2() > 0.5 ? 1 : -1;
  const nadirCenter = width / 2;
  const halfW = width / 2;

  const tRelX = 0.35 + r2() * 0.45;
  const tRelY = 0.25 + r2() * 0.45;
  const targetX = side === 1 ? nadirCenter + tRelX * halfW : nadirCenter - tRelX * halfW;
  const targetY = tRelY * height;
  const targetW = 18 + r2() * 28;
  const targetH = 10 + r2() * 18;
  const shadowLen = 30 + r2() * 60;

  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const brightnessDelta = (brightness - 100) * 1.2;

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const idx = (py * width + px) * 4;
      const normX = px / width;
      const normY = py / height;
      const distFromNadir = Math.abs(px - nadirCenter) / halfW;

      let intensity = 0;

      if (distFromNadir < 0.04) {
        intensity = 0.02 + fractalNoise(noiseBase, NOISE_SIZE, normX * 8, normY * 8) * 0.04;
      } else {
        const coarseNoise = fractalNoise(noiseBase,   NOISE_SIZE, normX * 6,  normY * 4,  3);
        const fineNoise   = fractalNoise(noiseDetail,  NOISE_SIZE, normX * 14, normY * 10, 2);
        const veryFine    = fractalNoise(noiseFine,    NOISE_SIZE, normX * 32, normY * 24, 1);

        intensity = 0.06 + coarseNoise * 0.12 + fineNoise * 0.05;

        const seabedStart = 0.65;
        if (normY > seabedStart) {
          const seabedFrac = (normY - seabedStart) / (1 - seabedStart);
          const seabedIntensity = 0.28 + coarseNoise * 0.38 + fineNoise * 0.18 + veryFine * 0.08;
          intensity = intensity + (seabedIntensity - intensity) * seabedFrac;
        }

        if (px < nadirCenter) {
          intensity += fractalNoise(noiseFine, NOISE_SIZE, normX * 20, normY * 15, 1) * 0.06;
        }

        if (py % 3 === 0) intensity += 0.012;
        intensity += distFromNadir * 0.08;
        intensity = Math.min(1, intensity);
      }

      // Acoustic shadow
      const inShadowX = side === 1
        ? (px > targetX && px < targetX + shadowLen)
        : (px < targetX && px > targetX - shadowLen);

      if (inShadowX) {
        const shadowProgress = side === 1
          ? (px - targetX) / shadowLen
          : (targetX - px) / shadowLen;
        const shadowHalfH = (targetH * 0.6) * (1 + shadowProgress * 1.2);
        if (Math.abs(py - targetY) < shadowHalfH) {
          const shadowAlpha = (1 - shadowProgress) * 0.75;
          intensity *= (1 - shadowAlpha);
          intensity = Math.max(0.01, intensity);
        }
      }

      // Target bright return
      const dx = (px - targetX) / (targetW * 0.5);
      const dy = (py - targetY) / (targetH * 0.5);
      const distToTarget = dx * dx + dy * dy;
      if (distToTarget < 1) {
        const highlight = Math.pow(1 - distToTarget, 1.5);
        intensity = intensity * (1 - highlight) + 0.75 * highlight;
      }

      if (mode === 'corrected') {
        intensity = Math.pow(intensity, 0.85);
      }

      let v = intensity * 255;
      v = ((v / 255 - 0.5) * (contrast / 100) + 0.5) * 255;
      v = v + brightnessDelta;
      v = Math.max(0, Math.min(255, v));

      data[idx] = data[idx + 1] = data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Corrected: faint grid lines
  if (mode === 'corrected') {
    ctx.strokeStyle = 'rgba(42,143,191,0.07)';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([]);
    for (let x = 0; x < width; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
  }

  // Heatmap overlay
  if (mode === 'heatmap') {
    const heatData = ctx.getImageData(0, 0, width, height);
    const hd = heatData.data;
    for (let py = 0; py < height; py++) {
      for (let px = 0; px < width; px++) {
        const i = (py * width + px) * 4;
        const grey = hd[i] / 255;
        let r = 0, g = 0, b = 0, a = 0;
        if (grey < 0.25) {
          b = 200; a = Math.round(grey * 2 * 140);
        } else if (grey < 0.55) {
          g = 180; a = 70;
        } else {
          r = 220;
          g = Math.round((1 - (grey - 0.55) / 0.45) * 100);
          a = Math.round(((grey - 0.55) / 0.45) * 160 + 60);
        }
        const alpha = a / 255;
        hd[i]     = Math.round(hd[i]     * (1 - alpha * 0.6) + r * alpha * 0.6);
        hd[i + 1] = Math.round(hd[i + 1] * (1 - alpha * 0.6) + g * alpha * 0.6);
        hd[i + 2] = Math.round(hd[i + 2] * (1 - alpha * 0.6) + b * alpha * 0.6);
      }
    }
    ctx.putImageData(heatData, 0, 0);
  }

  // Detection box
  if (mode === 'overlay' || showBoxes) {
    const bx = targetX - targetW * 0.5;
    const by = targetY - targetH * 0.5;
    ctx.strokeStyle = '#C68B2A';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    ctx.strokeRect(bx, by, targetW, targetH);
    const cm = 5;
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#E8A83A';
    [[bx, by, bx + cm, by, bx, by + cm], [bx + targetW - cm, by, bx + targetW, by, bx + targetW, by + cm],
     [bx, by + targetH - cm, bx, by + targetH, bx + cm, by + targetH],
     [bx + targetW - cm, by + targetH, bx + targetW, by + targetH, bx + targetW, by + targetH - cm]
    ].forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
    });
    const confStr = `${Math.round(72 + (seed % 100) / 4)}% Debris`;
    ctx.font = '500 9px JetBrains Mono, monospace';
    const tw = ctx.measureText(confStr).width;
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(bx, by - 16, tw + 6, 14);
    ctx.fillStyle = '#E8A83A';
    ctx.fillText(confStr, bx + 3, by - 5);
  }

  // Scale bar
  const sbY = height - 10;
  const sbX = 22;
  const sbW = 60;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(sbX, sbY); ctx.lineTo(sbX + sbW, sbY);
  ctx.moveTo(sbX, sbY - 4); ctx.lineTo(sbX, sbY + 4);
  ctx.moveTo(sbX + sbW, sbY - 4); ctx.lineTo(sbX + sbW, sbY + 4);
  ctx.stroke();
  ctx.font = '8px JetBrains Mono, monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText('5 m', sbX + sbW / 2 - 8, sbY - 6);

  // PORT / STBD
  ctx.font = '600 8px JetBrains Mono, monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillText('PORT', 8, 13);
  ctx.fillText('STBD', width - 34, 13);

  // Nadir line
  ctx.strokeStyle = 'rgba(42,143,191,0.2)';
  ctx.lineWidth = 0.5;
  ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.moveTo(nadirCenter, 0); ctx.lineTo(nadirCenter, height); ctx.stroke();
  ctx.setLineDash([]);

  // Depth markers
  const depthLabels = ['20m', '25m', '30m', '35m', '40m'];
  const depthStep = height / (depthLabels.length + 1);
  ctx.font = '7px JetBrains Mono, monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  depthLabels.forEach((label, i) => {
    const dy = depthStep * (i + 1);
    ctx.fillText(label, 3, dy + 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 4]);
    ctx.beginPath(); ctx.moveTo(22, dy); ctx.lineTo(width, dy); ctx.stroke();
    ctx.setLineDash([]);
  });

  // Mode label
  ctx.font = '600 8px JetBrains Mono, monospace';
  ctx.fillStyle = 'rgba(109,199,232,0.7)';
  const modeLabel = { raw: 'RAW', corrected: 'CORRECTED', overlay: 'AI OVERLAY', heatmap: 'HEATMAP' }[mode];
  ctx.fillText(modeLabel, width - ctx.measureText(modeLabel).width - 6, 13);
}

// ---- React component ------------------------------------------
const SonarCanvas: React.FC<SonarCanvasProps> = (props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    if (canvasRef.current) drawSonar(canvasRef.current, props);
  }, [props.candidateId, props.width, props.height, props.mode, props.showBoxes, props.brightness, props.contrast]);

  useEffect(() => { draw(); }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      width={props.width}
      height={props.height}
      style={{
        display: 'block',
        width: '100%',
        height: 'auto',
        imageRendering: 'crisp-edges',
        background: '#0a0a0a',
      }}
    />
  );
};

export default SonarCanvas;
