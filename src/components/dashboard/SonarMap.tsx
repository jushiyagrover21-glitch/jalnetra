// ============================================================
// JALNETRA — Sonar Map (Canvas-based)
// Command Centre — Marine Survey Visualisation
// SIH 2026 | Team Jalnetra
// ============================================================

import React, { useEffect, useRef, useCallback } from 'react';
import { CANDIDATES } from '../../data/mockData';
import type { Candidate } from '../../types';

interface SonarMapProps {
  onCandidateClick: (id: string) => void;
}

// Lat/lon bounds of the survey area
const LAT_MIN = 12.77;
const LAT_MAX = 12.95;
const LON_MIN = 80.17;
const LON_MAX = 80.30;

function latLonToCanvas(
  lat: number,
  lon: number,
  w: number,
  h: number,
  padX = 50,
  padY = 40
): [number, number] {
  const x = padX + ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (w - padX * 2);
  const y = padY + (1 - (lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * (h - padY * 2);
  return [x, y];
}

function canvasToLatLon(
  cx: number,
  cy: number,
  w: number,
  h: number,
  padX = 50,
  padY = 40
): [number, number] {
  const lon = LON_MIN + ((cx - padX) / (w - padX * 2)) * (LON_MAX - LON_MIN);
  const lat = LAT_MIN + (1 - (cy - padY) / (h - padY * 2)) * (LAT_MAX - LAT_MIN);
  return [lat, lon];
}

function priorityColor(priority: string): string {
  switch (priority) {
    case 'CRITICAL': return '#B93535';
    case 'HIGH':     return '#C68B2A';
    case 'MEDIUM':   return '#2A8FBF';
    case 'LOW':      return '#2A8FBF';
    default:         return '#6B5EA8';
  }
}

function objectClassColor(c: Candidate): string {
  if (c.objectClass === 'ABSTAIN') return '#6B5EA8';
  return priorityColor(c.priority);
}

const SonarMap: React.FC<SonarMapProps> = ({ onCandidateClick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const sweepAngleRef = useRef<number>(0);
  const mousePosRef = useRef<[number, number]>([0, 0]);

  const draw = useCallback((ts: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const padX = 50;
    const padY = 40;

    // --- Background ---
    ctx.fillStyle = '#0B1929';
    ctx.fillRect(0, 0, W, H);

    // --- Grid ---
    ctx.strokeStyle = 'rgba(42,143,191,0.06)';
    ctx.lineWidth = 1;
    for (let x = padX; x <= W - padX; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, padY); ctx.lineTo(x, H - padY); ctx.stroke();
    }
    for (let y = padY; y <= H - padY; y += 40) {
      ctx.beginPath(); ctx.moveTo(padX, y); ctx.lineTo(W - padX, y); ctx.stroke();
    }

    // --- Depth contours ---
    ctx.setLineDash([6, 10]);
    ctx.strokeStyle = 'rgba(42,143,191,0.12)';
    ctx.lineWidth = 1;
    const contourCount = 5;
    for (let i = 0; i < contourCount; i++) {
      const baseY = padY + ((H - padY * 2) / (contourCount + 1)) * (i + 1);
      ctx.beginPath();
      ctx.moveTo(padX, baseY);
      for (let x = padX; x <= W - padX; x += 4) {
        const wave = Math.sin(x * 0.018 + i * 1.4 + ts * 0.0002) * 5 +
                     Math.sin(x * 0.008 + i * 0.7) * 3;
        ctx.lineTo(x, baseY + wave);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // --- Survey swath rectangle ---
    const [sx0, sy0] = latLonToCanvas(LAT_MAX - 0.01, LON_MIN + 0.01, W, H);
    const [sx1, sy1] = latLonToCanvas(LAT_MIN + 0.01, LON_MAX - 0.01, W, H);
    ctx.fillStyle = 'rgba(42,143,191,0.04)';
    ctx.strokeStyle = 'rgba(42,143,191,0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
    ctx.strokeRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
    ctx.setLineDash([]);

    // --- Survey path (zigzag vessel track) ---
    ctx.strokeStyle = 'rgba(109,199,232,0.25)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    const linesCount = 7;
    for (let i = 0; i <= linesCount; i++) {
      const frac = i / linesCount;
      const lat = LAT_MIN + 0.01 + (LAT_MAX - LAT_MIN - 0.02) * (1 - frac);
      const lon = i % 2 === 0 ? LON_MIN + 0.015 : LON_MAX - 0.015;
      const [px, py] = latLonToCanvas(lat, lon, W, H);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // --- Vessel position (centre of sweep) ---
    const vesselLat = 12.86;
    const vesselLon = 80.23;
    const [vx, vy] = latLonToCanvas(vesselLat, vesselLon, W, H);

    // --- Sonar sweep wedge ---
    sweepAngleRef.current = (ts * 0.001) % (Math.PI * 2);
    const sweep = sweepAngleRef.current;
    const sweepRange = 120;
    const sweepRad = (sweepRange * Math.PI) / 180;
    const grad = ctx.createRadialGradient(vx, vy, 0, vx, vy, sweepRange);
    grad.addColorStop(0, 'rgba(42,143,191,0.14)');
    grad.addColorStop(0.7, 'rgba(42,143,191,0.06)');
    grad.addColorStop(1, 'rgba(42,143,191,0.00)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    ctx.arc(vx, vy, sweepRange, sweep - sweepRad / 2, sweep + sweepRad / 2);
    ctx.closePath();
    ctx.fill();

    // Sweep leading edge
    ctx.strokeStyle = 'rgba(42,143,191,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    ctx.lineTo(
      vx + Math.cos(sweep + sweepRad / 2) * sweepRange,
      vy + Math.sin(sweep + sweepRad / 2) * sweepRange
    );
    ctx.stroke();

    // --- Vessel dot ---
    ctx.fillStyle = '#6DC7E8';
    ctx.beginPath();
    ctx.arc(vx, vy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(109,199,232,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(vx, vy, 8, 0, Math.PI * 2);
    ctx.stroke();

    // --- Candidate markers ---
    CANDIDATES.forEach((c) => {
      const [cx, cy] = latLonToCanvas(c.lat, c.lon, W, H);
      const color = objectClassColor(c);

      if (c.priority === 'CRITICAL') {
        // Outer ring
        ctx.strokeStyle = color + '55';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.stroke();
        // Filled dot
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.priority === 'HIGH') {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.objectClass === 'ABSTAIN') {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = color + 'BB';
        ctx.beginPath();
        ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // --- North arrow ---
    const nx = padX - 20, ny = padY - 5;
    ctx.save();
    ctx.translate(nx, ny);
    ctx.strokeStyle = 'rgba(109,199,232,0.6)';
    ctx.lineWidth = 1.5;
    ctx.fillStyle = 'rgba(109,199,232,0.7)';
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(5, 4); ctx.lineTo(0, 0); ctx.lineTo(-5, 4); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7A96B0';
    ctx.font = '9px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N', 0, -15);
    ctx.restore();

    // --- Scale bar ---
    const scaleBarPx = 80;
    const lonSpanPerPx = (LON_MAX - LON_MIN) / (W - padX * 2);
    const degPerPx = lonSpanPerPx * scaleBarPx;
    const kmPerDeg = 111.32 * Math.cos((((LAT_MIN + LAT_MAX) / 2) * Math.PI) / 180);
    const scaleKm = (degPerPx * kmPerDeg).toFixed(1);
    const sbx = padX + 8;
    const sby = H - padY + 18;
    ctx.fillStyle = 'rgba(109,199,232,0.7)';
    ctx.fillRect(sbx, sby, scaleBarPx, 2);
    ctx.fillRect(sbx, sby - 3, 2, 8);
    ctx.fillRect(sbx + scaleBarPx - 2, sby - 3, 2, 8);
    ctx.fillStyle = '#7A96B0';
    ctx.font = '9px JetBrains Mono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`~${scaleKm} km`, sbx, sby + 14);

    // --- Coordinates (mouse position) ---
    const [ml, mo] = canvasToLatLon(mousePosRef.current[0], mousePosRef.current[1], W, H);
    const coordText = `${ml.toFixed(4)}°N  ${mo.toFixed(4)}°E`;
    ctx.fillStyle = 'rgba(74,101,128,0.85)';
    ctx.font = '9px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(coordText, W - padX + 38, H - padY + 18);

    // --- Legend top-right ---
    const legendItems = [
      { label: 'CRITICAL', color: '#B93535' },
      { label: 'HIGH',     color: '#C68B2A' },
      { label: 'MEDIUM/LOW', color: '#2A8FBF' },
      { label: 'ABSTAIN', color: '#6B5EA8' },
      { label: 'VESSEL',  color: '#6DC7E8' },
    ];
    const lx = W - padX + 8;
    const ly = padY + 2;
    ctx.font = '8.5px JetBrains Mono, monospace';
    legendItems.forEach((item, i) => {
      const iy = ly + i * 16;
      ctx.fillStyle = item.color;
      ctx.fillRect(lx, iy, 8, 8);
      ctx.fillStyle = '#7A96B0';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, lx + 12, iy + 8);
    });

    // --- Border frame ---
    ctx.strokeStyle = 'rgba(26,79,114,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(padX, padY, W - padX * 2, H - padY * 2);

    rafRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ro = new ResizeObserver(() => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    });
    ro.observe(container);
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight || 460;

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [draw]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mousePosRef.current = [e.clientX - rect.left, e.clientY - rect.top];
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const W = canvas.width;
    const H = canvas.height;

    let nearest: Candidate | null = null;
    let nearestDist = Infinity;

    CANDIDATES.forEach((c) => {
      const [cx, cy] = latLonToCanvas(c.lat, c.lon, W, H);
      const dist = Math.hypot(cx - mx, cy - my);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = c;
      }
    });

    if (nearest && nearestDist <= 15) {
      onCandidateClick((nearest as Candidate).id);
    }
  }, [onCandidateClick]);

  return (
    <div ref={containerRef} className="relative w-full" style={{ height: 460 }}>
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onMouseMove={handleMouseMove}
        onClick={handleClick}
      />
      {/* Survey label overlay */}
      <div className="absolute top-2 left-12 pointer-events-none">
        <span className="mono-label text-xxs">SV-2026-0892 — BAY OF BENGAL SECTOR 7</span>
      </div>
    </div>
  );
};

export default SonarMap;
