// ============================================================
// JALNETRA — SonarCanvas
// Synthetic side-scan sonar image renderer via HTML Canvas
// Features multiple colormaps, acoustic intensity inspection, & shadow geometry
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { playSonarPing } from '../../utils/audio';

export type SonarColormap = 'grayscale' | 'copper' | 'cyan' | 'phosphor';

export interface SonarCanvasProps {
  candidateId: string;
  width: number;
  height: number;
  mode: 'raw' | 'corrected' | 'overlay' | 'heatmap';
  showBoxes: boolean;
  brightness?: number; // 0–200, default 100
  contrast?: number;   // 0–200, default 100
  colormap?: SonarColormap;
  enableInspection?: boolean;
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

function fractalNoise(arr: Float32Array, size: number, x: number, y: number, octaves = 4): number {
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

// Colormap mapper
function mapColor(intensityNorm: number, colormap: SonarColormap): [number, number, number] {
  const v = Math.max(0, Math.min(1, intensityNorm));
  if (colormap === 'copper') {
    // Copper / Bronze bathymetric palette
    return [
      Math.min(255, Math.round(v * 280)),
      Math.min(255, Math.round(v * 170)),
      Math.min(255, Math.round(v * 80)),
    ];
  }
  if (colormap === 'cyan') {
    // Deep Ocean Cyan palette
    return [
      Math.min(255, Math.round(v * 70)),
      Math.min(255, Math.round(v * 200)),
      Math.min(255, Math.round(v * 255)),
    ];
  }
  if (colormap === 'phosphor') {
    // Amber Phosphor CRT palette
    return [
      Math.min(255, Math.round(v * 255)),
      Math.min(255, Math.round(v * 190)),
      Math.min(255, Math.round(v * 40)),
    ];
  }
  // Standard Grayscale
  const g = Math.round(v * 255);
  return [g, g, g];
}

const SonarCanvas: React.FC<SonarCanvasProps> = (props) => {
  const {
    candidateId,
    width,
    height,
    mode,
    showBoxes,
    brightness = 100,
    contrast = 100,
    colormap = 'grayscale',
    enableInspection = true,
  } = props;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [inspectData, setInspectData] = useState<{ x: number; y: number; db: number; range: number } | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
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
          // Nadir altitude water column gap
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

        // Target bright acoustic return
        const dx = (px - targetX) / (targetW * 0.5);
        const dy = (py - targetY) / (targetH * 0.5);
        const distToTarget = dx * dx + dy * dy;
        if (distToTarget < 1) {
          const highlight = Math.pow(1 - distToTarget, 1.5);
          intensity = intensity * (1 - highlight) + 0.85 * highlight;
        }

        if (mode === 'corrected') {
          intensity = Math.pow(intensity, 0.85);
        }

        let v = intensity * 255;
        v = ((v / 255 - 0.5) * (contrast / 100) + 0.5) * 255;
        v = v + brightnessDelta;
        v = Math.max(0, Math.min(255, v));

        const [r, g, b] = mapColor(v / 255, colormap);

        data[idx]     = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Corrected grid
    if (mode === 'corrected') {
      ctx.strokeStyle = 'rgba(42,143,191,0.08)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += 30) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }
    }

    // Heatmap mode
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

    // AI Overlay Bounding Box
    if (mode === 'overlay' || showBoxes) {
      const bx = targetX - targetW * 0.5;
      const by = targetY - targetH * 0.5;
      ctx.strokeStyle = '#C68B2A';
      ctx.lineWidth = 1.5;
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

      const confStr = `${Math.round(74 + (seed % 100) / 4)}% Debris`;
      ctx.font = '500 9px JetBrains Mono, monospace';
      const tw = ctx.measureText(confStr).width;
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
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
    ctx.beginPath();
    ctx.moveTo(sbX, sbY); ctx.lineTo(sbX + sbW, sbY);
    ctx.moveTo(sbX, sbY - 4); ctx.lineTo(sbX, sbY + 4);
    ctx.moveTo(sbX + sbW, sbY - 4); ctx.lineTo(sbX + sbW, sbY + 4);
    ctx.stroke();
    ctx.font = '8px JetBrains Mono, monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText('5 m', sbX + sbW / 2 - 8, sbY - 6);

    // PORT / STBD labels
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

    // Colormap & Mode Badge
    ctx.font = '600 8px JetBrains Mono, monospace';
    ctx.fillStyle = 'rgba(109,199,232,0.7)';
    const modeLabel = `${mode.toUpperCase()} · ${colormap.toUpperCase()}`;
    ctx.fillText(modeLabel, width - ctx.measureText(modeLabel).width - 6, 13);
  }, [candidateId, width, height, mode, showBoxes, brightness, contrast, colormap]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!enableInspection) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    const distFromCenter = Math.abs(x - width / 2);
    const rangeM = ((distFromCenter / (width / 2)) * 50).toFixed(1);
    const simulatedDb = (-32 + (Math.sin(x * 0.05) * 8 + Math.cos(y * 0.05) * 6)).toFixed(1);

    setInspectData({ x, y, db: Number(simulatedDb), range: Number(rangeM) });
  };

  const handleMouseLeave = () => {
    setInspectData(null);
  };

  const handleClick = () => {
    playSonarPing(920, 0.25, 0.06);
  };

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        className="cursor-crosshair w-full block rounded"
        style={{
          imageRendering: 'crisp-edges',
          background: '#060F1A',
        }}
      />

      {/* Real-time Acoustic Crosshair Inspector */}
      {inspectData && (
        <div className="absolute bottom-2 right-2 bg-navy-950/90 border border-steel-500/40 rounded px-2 py-1 flex items-center gap-3 text-xxs font-mono pointer-events-none shadow-lg backdrop-blur-sm">
          <span className="text-text-muted">Slant-Range: <strong className="text-steel-300">{inspectData.range} m</strong></span>
          <span className="text-text-muted">Intensity: <strong className="text-status-green">{inspectData.db} dB</strong></span>
          <span className="text-xxs text-steel-400">Click to Sonify</span>
        </div>
      )}
    </div>
  );
};

export default SonarCanvas;
