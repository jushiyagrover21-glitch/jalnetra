// ============================================================
// JALNETRA — Evidence Packet Page
// /pages/Evidence.tsx
// Comprehensive multi-engine AI assessment with sonar overlays
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Download, Shield, AlertTriangle, CheckCircle,
  Clock, Cpu, Layers, HelpCircle, Eye, Sliders, ExternalLink
} from 'lucide-react';
import { AppContext } from '../components/layout/AppContext';
import SonarCanvas from '../components/sonar/SonarCanvas';
import { CANDIDATES, SURVEYS } from '../data/mockData';
import type { Candidate, EngineResult } from '../types';

export default function Evidence() {
  const ctx = useContext(AppContext);
  const selectedCandidateId = ctx?.selectedCandidateId || 'JL-00482';
  const setCurrentPage = ctx?.setCurrentPage || (() => {});
  const setSelectedCandidateId = ctx?.setSelectedCandidateId || (() => {});

  const candidate: Candidate = CANDIDATES.find(c => c.id === selectedCandidateId) || CANDIDATES[0];
  const survey = SURVEYS.find(s => s.id === candidate.surveyId) || SURVEYS[0];

  const [sonarMode, setSonarMode] = useState<'raw' | 'corrected' | 'overlay' | 'heatmap'>('overlay');
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [showBoxes, setShowBoxes] = useState<boolean>(true);

  const isSpecial = candidate.objectClass === 'UNKNOWN' || candidate.objectClass === 'ABSTAIN';

  const totalEngineMs = candidate.engines.reduce((sum, e) => sum + e.processingMs, 0);
  const passedEngines = candidate.engines.filter(e => e.status === 'PASS').length;

  return (
    <div className="flex flex-col gap-4 p-4 min-h-0 bg-navy-950 text-text-primary">
      {/* ── Top Navigation Bar ── */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentPage('detections')}
            className="btn-secondary flex items-center gap-1.5 py-1.5 px-3"
          >
            <ArrowLeft size={13} />
            Detection Queue
          </button>
          <div className="h-4 w-px bg-steel-700/30" />
          <span className="mono-label text-xxs">EVIDENCE PACKET:</span>
          <span className="mono-id font-bold text-sm">{candidate.id}</span>
          <span className={
            candidate.priority === 'CRITICAL' ? 'badge-high' :
            candidate.priority === 'HIGH' ? 'badge-medium' : 'badge-low'
          }>
            {candidate.priority}
          </span>
          <span className={
            candidate.status === 'CONFIRMED' ? 'badge-ok' :
            candidate.status === 'REJECTED' ? 'badge-high' : 'badge-unknown'
          }>
            {candidate.status}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick select other candidate */}
          <select
            className="field-select text-xs py-1 px-2 w-36"
            value={candidate.id}
            onChange={(e) => setSelectedCandidateId(e.target.value)}
          >
            {CANDIDATES.slice(0, 15).map(c => (
              <option key={c.id} value={c.id}>
                {c.id} ({c.priority})
              </option>
            ))}
          </select>

          <button
            onClick={() => setCurrentPage('review')}
            className="btn-primary flex items-center gap-1.5 py-1.5"
          >
            Proceed to Review
            <ExternalLink size={12} />
          </button>
        </div>
      </div>

      {/* ── Candidate Identity Metadata Strip ── */}
      <div className="panel p-3 bg-navy-900/90">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-2">
          <div>
            <p className="mono-label">Candidate ID</p>
            <p className="mono-value font-semibold">{candidate.id}</p>
          </div>
          <div>
            <p className="mono-label">Survey ID</p>
            <p className="mono-value">{candidate.surveyId}</p>
          </div>
          <div>
            <p className="mono-label">Geo-Coordinates</p>
            <p className="mono-value">{candidate.lat.toFixed(4)}°N, {candidate.lon.toFixed(4)}°E</p>
          </div>
          <div>
            <p className="mono-label">Water Depth</p>
            <p className="mono-value">{candidate.depth.toFixed(1)} m</p>
          </div>
          <div>
            <p className="mono-label">Contact Dims</p>
            <p className="mono-value">{candidate.contactDimensions.width.toFixed(1)}m × {candidate.contactDimensions.height.toFixed(1)}m</p>
          </div>
          <div>
            <p className="mono-label">Acoustic Shadow</p>
            <p className="mono-value">{candidate.shadowLength.toFixed(1)} m</p>
          </div>
          <div>
            <p className="mono-label">Sensor Model</p>
            <p className="mono-value">{survey.sensor}</p>
          </div>
          <div>
            <p className="mono-label">Survey Frequency</p>
            <p className="mono-value">{survey.frequency}</p>
          </div>
          <div>
            <p className="mono-label">Vessel</p>
            <p className="mono-value">{survey.vessel}</p>
          </div>
          <div>
            <p className="mono-label">Frame Index</p>
            <p className="mono-value">Frame #{candidate.frameIndex}</p>
          </div>
          <div>
            <p className="mono-label">Pipeline Version</p>
            <p className="mono-value">{survey.processingVersion}</p>
          </div>
          <div>
            <p className="mono-label">File Provenance</p>
            <p className="mono-value text-xxs truncate" title={survey.fileHash}>{survey.fileHash.slice(0, 18)}...</p>
          </div>
        </div>
      </div>

      {/* ── Main Two-Column Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* ── Left Column (7 cols) : Sonar Imagery & AI Assessment ── */}
        <div className="lg:col-span-7 flex flex-col gap-4">

          {/* Sonar Evidence Display */}
          <div className="panel">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <Layers size={13} className="text-steel-400" />
                <span className="panel-title">Side-Scan Sonar Acoustic Return</span>
              </div>
              <div className="flex items-center gap-1.5">
                {(['raw', 'corrected', 'overlay', 'heatmap'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setSonarMode(mode)}
                    className={`text-xxs font-mono uppercase px-2 py-1 rounded transition-colors ${
                      sonarMode === mode
                        ? 'bg-steel-600 text-white font-semibold'
                        : 'bg-navy-800 text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Sonar Canvas */}
            <div className="p-3 bg-navy-950 flex flex-col items-center">
              <div className="w-full border border-steel-700/40 rounded overflow-hidden shadow-inner">
                <SonarCanvas
                  candidateId={candidate.id}
                  width={680}
                  height={320}
                  mode={sonarMode}
                  showBoxes={showBoxes}
                  brightness={brightness}
                  contrast={contrast}
                />
              </div>

              {/* Sonar Control Sliders */}
              <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 px-1">
                <div className="flex items-center gap-2">
                  <span className="mono-label text-xxs w-16">Contrast:</span>
                  <input
                    type="range"
                    min="50"
                    max="180"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-steel-500 h-1 bg-navy-800 rounded"
                  />
                  <span className="mono-value text-xxs w-8">{contrast}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="mono-label text-xxs w-16">Gain/Bright:</span>
                  <input
                    type="range"
                    min="50"
                    max="160"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-steel-500 h-1 bg-navy-800 rounded"
                  />
                  <span className="mono-value text-xxs w-8">{brightness}%</span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={showBoxes}
                      onChange={(e) => setShowBoxes(e.target.checked)}
                      className="accent-steel-500"
                    />
                    <span className="text-xxs text-text-secondary">Bounding Boxes</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* AI Assessment Panel */}
          <div className="panel">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <Cpu size={13} className="text-steel-400" />
                <span className="panel-title">Multi-Modal AI Classification Assessment</span>
              </div>
              <span className="mono-label">Platt-Calibrated Decision</span>
            </div>

            <div className="p-4 space-y-4">
              <div className="flex items-start justify-between flex-wrap gap-3 pb-3 border-b border-steel-700/20">
                <div>
                  <span className="mono-label">Primary AI Classification</span>
                  <h3 className={`text-base font-bold mt-0.5 ${isSpecial ? 'text-status-purple' : 'text-text-primary'}`}>
                    {candidate.classification}
                  </h3>
                  <p className="text-xxs text-text-muted mt-0.5">
                    Object Path: <span className="font-mono text-steel-300">{candidate.objectClass}</span>
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="mono-label">Calibrated Confidence</p>
                    <p className={`text-2xl font-bold font-mono ${
                      candidate.calibratedConf >= 0.8 ? 'text-status-green' :
                      candidate.calibratedConf >= 0.5 ? 'text-status-amber' : 'text-status-red'
                    }`}>
                      {(candidate.calibratedConf * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="mono-label">Anomaly Score</p>
                    <p className="text-2xl font-bold font-mono text-text-secondary">
                      {candidate.anomalyScore.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Responsible AI Abstention Banner */}
              {isSpecial && (
                <div className="p-3 rounded bg-status-purple/10 border border-status-purple/30 flex items-start gap-2.5">
                  <AlertTriangle size={15} className="text-status-purple shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-status-purple">
                      {candidate.objectClass === 'ABSTAIN'
                        ? 'RESPONSIBLE AI ABSTENTION TRIGGERED'
                        : 'UNKNOWN ACOUSTIC STRUCTURE (OUT-OF-DISTRIBUTION)'}
                    </p>
                    <p className="text-xxs text-text-secondary mt-0.5 leading-relaxed">
                      {candidate.objectClass === 'ABSTAIN'
                        ? 'The model confidence fell below the mandatory decision threshold. Classification was intentionally withheld to prevent false categorization.'
                        : 'Acoustic signature does not match known debris libraries (Mahalanobis distance > threshold). Flagged for expert human verification.'}
                    </p>
                  </div>
                </div>
              )}

              {/* 5 Indicator Metric Bars */}
              <div className="space-y-2">
                {[
                  { label: 'Learned Objectness', val: candidate.objectnessScore, desc: 'High acoustic contrast against seabed return' },
                  { label: 'Known-Class Match', val: candidate.knownClassMatch, desc: 'Cosine similarity to training library centroids' },
                  { label: 'Novelty / OOD Score', val: candidate.noveltyScore, desc: 'Feature distance from reference distribution' },
                  { label: 'Localization Confidence', val: candidate.localizationConf, desc: 'Bounding box IoU consistency across passes' },
                  { label: 'Image Quality Index', val: candidate.imageQuality, desc: 'Signal-to-noise ratio & beam alignment' },
                ].map(m => (
                  <div key={m.label} className="flex flex-col gap-0.5">
                    <div className="flex justify-between items-center text-xxs">
                      <span className="font-medium text-text-secondary">{m.label}</span>
                      <span className="mono-value">{(m.val * 100).toFixed(1)}%</span>
                    </div>
                    <div className="metric-bar-track">
                      <div
                        className={`metric-bar-fill ${
                          m.val >= 0.7 ? 'bg-status-green' : m.val >= 0.4 ? 'bg-steel-500' : 'bg-status-amber'
                        }`}
                        style={{ width: `${m.val * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* ── Right Column (5 cols) : 14-Engine Specialist Grid & Policy Risk ── */}
        <div className="lg:col-span-5 flex flex-col gap-4">

          {/* 14-Engine Fusion Matrix */}
          <div className="panel">
            <div className="panel-header">
              <div>
                <span className="panel-title">14-Engine Specialist Fusion</span>
                <p className="text-xxs text-text-muted mt-0.5">Modular AI Architecture Verification</p>
              </div>
              <span className="badge-ok">{passedEngines}/15 Active</span>
            </div>

            <div className="p-3">
              <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
                {candidate.engines.map((eng: EngineResult) => (
                  <div
                    key={eng.id}
                    className="p-2 rounded bg-navy-900/60 border border-steel-700/20 flex flex-col gap-1 text-xxs hover:border-steel-600/40 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="mono-id font-bold px-1 py-0.2 rounded bg-steel-700/30 text-steel-300">
                          {eng.id}
                        </span>
                        <span className="font-medium text-text-primary">{eng.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="mono-label text-xxs">{eng.processingMs}ms</span>
                        <span className="dot-green" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <div className="metric-bar-track flex-1">
                        <div
                          className="metric-bar-fill bg-steel-500"
                          style={{ width: `${eng.confidence * 100}%` }}
                        />
                      </div>
                      <span className="mono-value w-10 text-right">
                        {(eng.confidence * 100).toFixed(0)}%
                      </span>
                    </div>

                    <p className="text-text-muted text-xxs italic truncate mt-0.5">
                      {eng.output}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 pt-2 border-t border-steel-700/20 flex justify-between items-center text-xxs">
                <span className="mono-label">Total Fusion Latency</span>
                <span className="mono-value">{totalEngineMs} ms</span>
              </div>
            </div>
          </div>

          {/* Priority & Environmental Risk Score */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Decision-Support Priority Score</span>
              <span className="badge-medium">Score: {candidate.priorityScore}/100</span>
            </div>

            <div className="p-4 space-y-3">
              <div className="p-2.5 rounded bg-navy-900/80 border border-steel-700/30">
                <p className="mono-label text-xxs uppercase tracking-wider mb-1">Priority Formulation Model</p>
                <code className="text-xxs font-mono text-steel-300 block bg-navy-950 p-2 rounded border border-steel-700/20">
                  Priority = (Confidence × 0.50) + (Env. Relevance × 0.30) + (Spatial Risk × 0.20)
                </code>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Assigned Priority Class</span>
                  <span className={`font-mono font-bold ${
                    candidate.priority === 'CRITICAL' ? 'text-status-red' :
                    candidate.priority === 'HIGH' ? 'text-status-amber' : 'text-steel-300'
                  }`}>
                    {candidate.priority}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Recommended Action</span>
                  <span className="font-mono text-text-primary text-right">
                    {candidate.priority === 'CRITICAL' ? 'Immediate Dive / ROV Inspection' :
                     candidate.priority === 'HIGH' ? 'Queue for Verification Mission' : 'Log in Environmental Registry'}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setCurrentPage('review')}
                  className="btn-primary w-full py-2 flex items-center justify-center gap-2"
                >
                  <CheckCircle size={13} />
                  Submit Analyst Review
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
