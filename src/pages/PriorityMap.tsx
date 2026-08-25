// ============================================================
// JALNETRA — Priority / Risk Map Page
// /pages/PriorityMap.tsx
// Spatial risk heat zones and decision-support operational ranking
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useRef, useEffect, useCallback, useContext } from 'react';
import { motion } from 'framer-motion';
import {
  Map as MapIcon, AlertTriangle, Filter, Eye,
  Shield, CheckCircle, ExternalLink, Compass
} from 'lucide-react';
import { AppContext } from '../components/layout/AppContext';
import { CANDIDATES } from '../data/mockData';
import type { Candidate } from '../types';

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

export default function PriorityMap() {
  const ctx = useContext(AppContext);
  const setSelectedCandidateId = ctx?.setSelectedCandidateId || (() => {});
  const setCurrentPage = ctx?.setCurrentPage || (() => {});

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Top 10 priority ranked candidates
  const topRanked = [...CANDIDATES].sort((a, b) => b.priorityScore - a.priorityScore).slice(0, 10);

  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const W = canvas.width;
    const H = canvas.height;
    const padX = 50;
    const padY = 40;

    // Background
    ctx2d.fillStyle = '#081422';
    ctx2d.fillRect(0, 0, W, H);

    // Bathymetry depth contours
    ctx2d.setLineDash([4, 8]);
    ctx2d.strokeStyle = 'rgba(42,143,191,0.12)';
    ctx2d.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const baseY = padY + ((H - padY * 2) / 7) * (i + 1);
      ctx2d.beginPath();
      ctx2d.moveTo(padX, baseY);
      for (let x = padX; x <= W - padX; x += 6) {
        const wave = Math.sin(x * 0.015 + i * 1.2) * 6;
        ctx2d.lineTo(x, baseY + wave);
      }
      ctx2d.stroke();
    }
    ctx2d.setLineDash([]);

    // Grid
    ctx2d.strokeStyle = 'rgba(42,143,191,0.05)';
    for (let x = padX; x <= W - padX; x += 40) {
      ctx2d.beginPath(); ctx2d.moveTo(x, padY); ctx2d.lineTo(x, H - padY); ctx2d.stroke();
    }
    for (let y = padY; y <= H - padY; y += 40) {
      ctx2d.beginPath(); ctx2d.moveTo(padX, y); ctx2d.lineTo(W - padX, y); ctx2d.stroke();
    }

    // Risk Heat Zones (Semi-transparent radial blobs)
    CANDIDATES.forEach((c) => {
      const [cx, cy] = latLonToCanvas(c.lat, c.lon, W, H);

      let rad = 25;
      let color = 'rgba(42,143,191,0.08)';
      if (c.priority === 'CRITICAL') {
        rad = 45;
        color = 'rgba(185,53,53,0.22)';
      } else if (c.priority === 'HIGH') {
        rad = 35;
        color = 'rgba(198,139,42,0.18)';
      }

      const grad = ctx2d.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'transparent');

      ctx2d.fillStyle = grad;
      ctx2d.beginPath();
      ctx2d.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx2d.fill();
    });

    // Draw Candidate Points
    CANDIDATES.forEach((c) => {
      const [cx, cy] = latLonToCanvas(c.lat, c.lon, W, H);

      if (c.priority === 'CRITICAL') {
        ctx2d.fillStyle = '#B93535';
        ctx2d.beginPath(); ctx2d.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx2d.fill();
        ctx2d.strokeStyle = '#FF4444';
        ctx2d.lineWidth = 1;
        ctx2d.beginPath(); ctx2d.arc(cx, cy, 8, 0, Math.PI * 2); ctx2d.stroke();
      } else if (c.priority === 'HIGH') {
        ctx2d.fillStyle = '#C68B2A';
        ctx2d.beginPath(); ctx2d.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx2d.fill();
      } else {
        ctx2d.fillStyle = '#2A8FBF';
        ctx2d.beginPath(); ctx2d.arc(cx, cy, 2.5, 0, Math.PI * 2); ctx2d.fill();
      }
    });

    // Border Frame
    ctx2d.strokeStyle = 'rgba(26,79,114,0.4)';
    ctx2d.strokeRect(padX, padY, W - padX * 2, H - padY * 2);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    canvas.width = container.clientWidth;
    canvas.height = 540;
    drawMap();

    const handleResize = () => {
      if (container && canvas) {
        canvas.width = container.clientWidth;
        drawMap();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawMap]);

  const handleInspect = (id: string) => {
    setSelectedCandidateId(id);
    setCurrentPage('evidence');
  };

  return (
    <div className="flex flex-col gap-4 p-4 min-h-0 bg-navy-950 text-text-primary">
      {/* ---- Page Header ---- */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Compass size={18} className="text-steel-400" />
            <h2 className="text-base font-semibold text-text-primary tracking-wide uppercase">
              Priority Risk &amp; Spatial Heatmap
            </h2>
          </div>
          <p className="text-xxs text-text-muted mt-0.5 font-mono">
            E12 Policy-Priority Engine · Shore-Side Action Optimization
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge-high">8 Critical Heat Zones</span>
          <span className="badge-medium">29 High Risk Areas</span>
        </div>
      </div>

      {/* ---- Main Two-Column Layout ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Left (7 cols): Canvas Risk Heatmap */}
        <div className="lg:col-span-7 panel flex flex-col">
          <div className="panel-header">
            <span className="panel-title">Marine Spatial Risk Zones (Bay of Bengal)</span>
            <div className="flex items-center gap-3 text-xxs font-mono">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-status-red" /> Critical Zone</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-status-amber" /> High Zone</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-steel-500" /> Monitored</span>
            </div>
          </div>

          <div ref={containerRef} className="p-2 flex-1 bg-navy-950">
            <canvas ref={canvasRef} className="w-full h-full rounded border border-steel-700/30" />
          </div>

          <div className="p-2.5 bg-navy-900 border-t border-steel-700/20 flex justify-between items-center text-xxs text-text-muted">
            <span>Spatial density computed via kernel density estimation on verified contact locations.</span>
            <span className="mono-label">Bathymetry: 10–55m</span>
          </div>
        </div>

        {/* Right (5 cols): Ranking Formula & Top Action Priorities */}
        <div className="lg:col-span-5 flex flex-col gap-4">

          {/* Formula Formulation Card */}
          <div className="panel p-3.5 space-y-2">
            <span className="panel-title">Priority Formulation Architecture</span>
            <p className="text-xxs text-text-secondary leading-relaxed">
              Synthesizes multi-factor decision weighting to recommend optimal deployment sequence for human dive &amp; salvage operations.
            </p>
            <div className="p-2 rounded bg-navy-950 border border-steel-700/30 font-mono text-xxs text-steel-300">
              Priority Score = (Calibrated Conf × 0.50) + (Env. Sensitivity × 0.30) + (Navigation Hazard × 0.20)
            </div>
          </div>

          {/* Top Ranked Candidates Action Table */}
          <div className="panel flex-1 flex flex-col">
            <div className="panel-header">
              <span className="panel-title">Top 10 Action Priorities</span>
              <span className="mono-label">Ranked Queue</span>
            </div>

            <div className="flex-1 overflow-y-auto max-h-96">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>ID &amp; Class</th>
                    <th>Score</th>
                    <th>Priority</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {topRanked.map((c, i) => (
                    <tr key={c.id} className="hover:bg-steel-700/10">
                      <td className="font-mono text-xxs text-text-muted">#{i + 1}</td>
                      <td>
                        <div className="font-mono text-xs font-bold text-steel-300">{c.id}</div>
                        <div className="text-xxs text-text-secondary truncate max-w-32">{c.classification}</div>
                      </td>
                      <td className="font-mono text-xs font-bold text-text-primary">
                        {c.priorityScore}
                      </td>
                      <td>
                        <span className={c.priority === 'CRITICAL' ? 'badge-high' : 'badge-medium'}>
                          {c.priority}
                        </span>
                      </td>
                      <td className="text-right">
                        <button
                          onClick={() => handleInspect(c.id)}
                          className="btn-secondary py-0.5 px-2 text-xxs"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-2.5 bg-navy-900 border-t border-steel-700/20 text-xxs text-text-muted">
              Prototype decision-support ranking. Official mission deployment requires human authority confirmation.
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
