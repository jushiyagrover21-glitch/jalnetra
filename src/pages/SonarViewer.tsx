// ============================================================
// JALNETRA — Side-Scan Sonar Viewer
// /pages/SonarViewer.tsx
// High-resolution acoustic swath analysis & enhancement workspace
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import {
  Maximize2, ZoomIn, ZoomOut, Sliders, Layers,
  Eye, FileText, CheckCircle, ArrowRight
} from 'lucide-react';
import { AppContext } from '../components/layout/AppContext';
import SonarCanvas from '../components/sonar/SonarCanvas';
import { CANDIDATES } from '../data/mockData';
import type { Candidate } from '../types';

export default function SonarViewer() {
  const ctx = useContext(AppContext);
  const selectedCandidateId = ctx?.selectedCandidateId || 'JL-00482';
  const setSelectedCandidateId = ctx?.setSelectedCandidateId || (() => {});
  const setCurrentPage = ctx?.setCurrentPage || (() => {});

  const [activeId, setActiveId] = useState<string>(selectedCandidateId);
  const [mode, setMode] = useState<'raw' | 'corrected' | 'overlay' | 'heatmap'>('overlay');
  const [contrast, setContrast] = useState<number>(100);
  const [brightness, setBrightness] = useState<number>(100);
  const [showBoxes, setShowBoxes] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  const candidate: Candidate = CANDIDATES.find(c => c.id === activeId) || CANDIDATES[0];

  const handleSelect = (id: string) => {
    setActiveId(id);
    setSelectedCandidateId(id);
  };

  return (
    <div className="flex flex-col gap-4 p-4 min-h-0 bg-navy-950 text-text-primary">
      {/* ---- Page Header ---- */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-text-primary tracking-wide uppercase">
            Side-Scan Sonar Swath Viewer
          </h2>
          <p className="text-xxs text-text-muted mt-0.5 font-mono">
            Interactive Radiometric &amp; Geometric Analysis Console
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage('evidence')}
            className="btn-primary flex items-center gap-1.5 py-1.5"
          >
            Open Evidence Packet
            <ArrowRight size={12} />
          </button>
        </div>
      </div>

      {/* ---- Main 3-Column Workspace ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* ── Left Sidebar (3 cols) : Candidate Selector ── */}
        <div className="lg:col-span-3 panel flex flex-col h-[680px]">
          <div className="panel-header">
            <span className="panel-title">Survey Contacts</span>
            <span className="mono-label">{CANDIDATES.length} Total</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-steel-700/15 p-1">
            {CANDIDATES.slice(0, 25).map(c => {
              const isSelected = c.id === activeId;
              return (
                <div
                  key={c.id}
                  onClick={() => handleSelect(c.id)}
                  className={`p-2.5 rounded cursor-pointer transition-colors ${
                    isSelected ? 'bg-steel-700/30 border-l-2 border-steel-400' : 'hover:bg-navy-800/60'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="mono-id font-bold">{c.id}</span>
                    <span className={c.priority === 'CRITICAL' ? 'badge-high' : 'badge-low'}>
                      {c.priority}
                    </span>
                  </div>
                  <div className="text-xs text-text-primary mt-1 truncate">{c.classification}</div>
                  <div className="flex justify-between items-center mt-1 text-xxs mono-label">
                    <span>Depth: {c.depth.toFixed(1)}m</span>
                    <span>{(c.calibratedConf * 100).toFixed(0)}% Conf</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Center (6 cols) : Large Interactive Sonar Canvas ── */}
        <div className="lg:col-span-6 panel flex flex-col h-[680px]">
          <div className="panel-header">
            <div className="flex items-center gap-2">
              <span className="panel-title">Target:</span>
              <span className="mono-id font-bold">{candidate.id}</span>
            </div>

            {/* Mode selection tabs */}
            <div className="flex items-center gap-1">
              {(['raw', 'corrected', 'overlay', 'heatmap'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`text-xxs font-mono uppercase px-2 py-1 rounded ${
                    mode === m
                      ? 'bg-steel-600 text-white font-semibold'
                      : 'bg-navy-800 text-text-muted hover:text-text-primary'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 bg-black p-2 flex items-center justify-center overflow-hidden">
            <div className="w-full border border-steel-700/40 rounded overflow-hidden">
              <SonarCanvas
                candidateId={candidate.id}
                width={640}
                height={380}
                mode={mode}
                showBoxes={showBoxes}
                brightness={brightness}
                contrast={contrast}
              />
            </div>
          </div>

          {/* Controls toolbar */}
          <div className="p-3 bg-navy-900 border-t border-steel-700/30 grid grid-cols-1 md:grid-cols-3 gap-3 text-xxs">
            <div className="flex items-center gap-2">
              <span className="mono-label w-16">Contrast:</span>
              <input
                type="range"
                min="50"
                max="180"
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-steel-500 h-1 bg-navy-800"
              />
              <span className="mono-value w-8">{contrast}%</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="mono-label w-16">Gain:</span>
              <input
                type="range"
                min="50"
                max="160"
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-steel-500 h-1 bg-navy-800"
              />
              <span className="mono-value w-8">{brightness}%</span>
            </div>

            <div className="flex items-center justify-end gap-3">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBoxes}
                  onChange={(e) => setShowBoxes(e.target.checked)}
                  className="accent-steel-500"
                />
                <span className="text-text-secondary">Bounding Box</span>
              </label>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setZoomLevel(z => Math.max(50, z - 25))}
                  className="btn-icon p-1"
                  title="Zoom Out"
                >
                  <ZoomOut size={12} />
                </button>
                <span className="mono-label">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel(z => Math.min(200, z + 25))}
                  className="btn-icon p-1"
                  title="Zoom In"
                >
                  <ZoomIn size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Panel (3 cols) : Contact Summary & Engines ── */}
        <div className="lg:col-span-3 panel flex flex-col h-[680px] p-3.5 space-y-4">
          <div>
            <span className="panel-title">Contact Intelligence</span>
            <h3 className="text-sm font-bold text-text-primary mt-1">{candidate.classification}</h3>
            <span className="mono-label text-xxs text-steel-400">Path: {candidate.objectClass}</span>
          </div>

          <div className="p-2.5 rounded bg-navy-900 border border-steel-700/20 space-y-1.5 text-xxs font-mono">
            <div className="flex justify-between">
              <span className="text-text-muted">Calib. Conf:</span>
              <span className="text-status-green font-bold">{(candidate.calibratedConf * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Anomaly Score:</span>
              <span className="text-status-amber">{candidate.anomalyScore.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Water Depth:</span>
              <span className="text-text-primary">{candidate.depth.toFixed(1)} m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Target Dims:</span>
              <span className="text-text-primary">{candidate.contactDimensions.width.toFixed(1)}m × {candidate.contactDimensions.height.toFixed(1)}m</span>
            </div>
          </div>

          {/* Top Engine Contributions */}
          <div className="space-y-2 flex-1">
            <span className="mono-label text-xxs">Top Engine Contributions</span>
            {candidate.engines.slice(0, 5).map(e => (
              <div key={e.id} className="text-xxs">
                <div className="flex justify-between text-text-secondary">
                  <span>{e.name}</span>
                  <span className="mono-value">{(e.confidence * 100).toFixed(0)}%</span>
                </div>
                <div className="metric-bar-track mt-0.5">
                  <div
                    className="metric-bar-fill bg-steel-500"
                    style={{ width: `${e.confidence * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setCurrentPage('review')}
            className="btn-primary w-full py-2 flex items-center justify-center gap-1.5 text-xs"
          >
            Review Contact
          </button>
        </div>

      </div>
    </div>
  );
}
