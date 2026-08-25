// ============================================================
// JALNETRA — Sonar Surveys & Ingestion Page
// /pages/Surveys.tsx
// Survey catalog and multi-sensor raw data ingestion
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import {
  UploadCloud, FileText, CheckCircle2, AlertCircle, Play,
  FolderOpen, Database, Radio, Check, HardDrive, ArrowRight
} from 'lucide-react';
import { AppContext } from '../components/layout/AppContext';
import { SURVEYS } from '../data/mockData';
import type { Survey } from '../types';

export default function Surveys() {
  const ctx = useContext(AppContext);
  const setCurrentPage = ctx?.setCurrentPage || (() => {});
  const setSelectedSurveyId = ctx?.setSelectedSurveyId || (() => {});
  const setDemoRunning = ctx?.setDemoRunning || (() => {});

  // Form states for simulated upload
  const [surveyName, setSurveyName] = useState('Gulf of Mannar Sector 4');
  const [sensor, setSensor] = useState('EdgeTech 4125 CHIRP SSS');
  const [frequency, setFrequency] = useState('900 kHz / 1800 kHz');
  const [location, setLocation] = useState('Gulf of Mannar Marine Reserve');
  const [seabedType, setSeabedType] = useState('Mixed sand-silt');
  const [depthRange, setDepthRange] = useState('12–45 m');
  const [vessel, setVessel] = useState('Survey Vessel Samudra Prabha');
  const [operator, setOperator] = useState('R. Krishnan');

  // Simulated upload states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<number>(0);

  const handleStartUpload = () => {
    setIsUploading(true);
    setUploadStep(1); // Integrity check

    setTimeout(() => {
      setUploadStep(2); // Metadata validation
      setTimeout(() => {
        setUploadStep(3); // Ingest complete & queue
        setTimeout(() => {
          setIsUploading(false);
          setDemoRunning(true);
          setCurrentPage('pipeline');
        }, 800);
      }, 700);
    }, 700);
  };

  const handleViewSurvey = (id: string) => {
    setSelectedSurveyId(id);
    setCurrentPage('dashboard');
  };

  return (
    <div className="flex flex-col gap-4 p-4 min-h-0 bg-navy-950 text-text-primary">
      {/* ---- Page Header ---- */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-text-primary tracking-wide uppercase">
            Sonar Survey Management &amp; Ingestion
          </h2>
          <p className="text-xxs text-text-muted mt-0.5 font-mono">
            Side-Scan Sonar (SSS) Datasets · Sensor Telemetry · Admissibility Engine
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge-ok">3 Surveys Indexed</span>
          <span className="badge-medium">1 Ingest Pending</span>
        </div>
      </div>

      {/* ---- Section 1: Survey Archive Table ---- */}
      <div className="panel flex flex-col">
        <div className="panel-header">
          <div className="flex items-center gap-2">
            <Database size={13} className="text-steel-400" />
            <span className="panel-title">Indexed Survey Catalog</span>
          </div>
          <span className="mono-label">Local Acoustic Store</span>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Survey ID</th>
                <th>Survey Name &amp; Area</th>
                <th>Sensor / Freq</th>
                <th>Depth Range</th>
                <th>Frames (QC)</th>
                <th>Coverage</th>
                <th>Detections</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {SURVEYS.map((sv: Survey) => (
                <tr key={sv.id} className="hover:bg-steel-700/10">
                  <td className="font-mono text-xs font-bold text-steel-300">
                    {sv.id}
                  </td>
                  <td>
                    <div className="font-medium text-xs text-text-primary">{sv.name}</div>
                    <div className="text-xxs text-text-muted">{sv.location}</div>
                  </td>
                  <td>
                    <div className="text-xs text-text-secondary">{sv.sensor}</div>
                    <div className="text-xxs font-mono text-steel-400">{sv.frequency}</div>
                  </td>
                  <td className="font-mono text-xxs text-text-secondary">
                    {sv.depthRange}
                  </td>
                  <td className="font-mono text-xxs">
                    {sv.totalFrames > 0 ? (
                      <span>{sv.passedQC.toLocaleString()} / {sv.totalFrames.toLocaleString()}</span>
                    ) : (
                      <span className="text-text-muted">—</span>
                    )}
                  </td>
                  <td className="font-mono text-xxs">
                    {sv.coverageKm2 > 0 ? `${sv.coverageKm2} km²` : '—'}
                  </td>
                  <td>
                    {sv.candidateCount > 0 ? (
                      <span className="badge-high font-mono">{sv.candidateCount} Contacts</span>
                    ) : (
                      <span className="text-xxs text-text-muted">None</span>
                    )}
                  </td>
                  <td>
                    <span className={
                      sv.status === 'COMPLETE' ? 'badge-ok' :
                      sv.status === 'PROCESSING' ? 'badge-medium' :
                      sv.status === 'INGESTING' ? 'badge-unknown' : 'badge-low'
                    }>
                      {sv.status}
                    </span>
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => handleViewSurvey(sv.id)}
                      className="btn-secondary py-1 px-2.5 text-xxs"
                    >
                      Inspect Map
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---- Section 2: Ingest New Sonar Survey ---- */}
      <div className="panel">
        <div className="panel-header">
          <div className="flex items-center gap-2">
            <UploadCloud size={14} className="text-steel-400" />
            <span className="panel-title">Ingest New Side-Scan Sonar Data Package</span>
          </div>
          <span className="mono-label">E0 Ingest &amp; Admissibility Module</span>
        </div>

        <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left: Drag & Drop Zone */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded border-2 border-dashed border-steel-700/50 bg-navy-900/60 text-center hover:border-steel-500/60 transition-colors">
            <div className="my-auto space-y-3">
              <div className="w-12 h-12 rounded-full bg-steel-700/20 text-steel-400 flex items-center justify-center mx-auto">
                <Radio size={24} className="animate-pulse" />
              </div>
              <div>
                <p className="text-xs font-semibold text-text-primary">
                  Drag and drop Side-Scan Sonar survey files here
                </p>
                <p className="text-xxs text-text-muted mt-1">
                  Supports raw swath files, GeoTIFF, NumPy matrices &amp; navigation logs
                </p>
              </div>

              <div className="flex justify-center gap-1.5 flex-wrap pt-2">
                {['.tif', '.tiff', '.npy', '.xtf', '.jsf', '.csv', '.png'].map(ext => (
                  <span key={ext} className="font-mono text-xxs px-1.5 py-0.5 rounded bg-navy-800 border border-steel-700/30 text-steel-300">
                    {ext}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-steel-700/20 flex justify-between items-center text-xxs text-text-muted">
              <span>Automated SHA-256 integrity checksum verification</span>
              <span className="mono-label">Max 10 GB</span>
            </div>
          </div>

          {/* Right: Metadata Validation Form */}
          <div className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="field-label">Survey Identifier / Name</label>
                <input
                  type="text"
                  value={surveyName}
                  onChange={(e) => setSurveyName(e.target.value)}
                  className="field-input text-xs"
                />
              </div>

              <div>
                <label className="field-label">Sonar Sensor Model</label>
                <select
                  value={sensor}
                  onChange={(e) => setSensor(e.target.value)}
                  className="field-select text-xs"
                >
                  <option>EdgeTech 4125 CHIRP SSS</option>
                  <option>Kongsberg M3 Multibeam + SSS</option>
                  <option>Klein 3500 High-Resolution SSS</option>
                  <option>Tritech StarFish 990F</option>
                </select>
              </div>

              <div>
                <label className="field-label">Operating Acoustic Frequency</label>
                <input
                  type="text"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="field-input text-xs"
                />
              </div>

              <div>
                <label className="field-label">Seabed Morphological Context</label>
                <select
                  value={seabedType}
                  onChange={(e) => setSeabedType(e.target.value)}
                  className="field-select text-xs"
                >
                  <option>Mixed sand-silt, low rugosity</option>
                  <option>Hard rocky substrate, high rugosity</option>
                  <option>Soft marine clay / mudflat</option>
                  <option>Coral rubble with biogenic structures</option>
                </select>
              </div>

              <div>
                <label className="field-label">Operating Water Depth Range</label>
                <input
                  type="text"
                  value={depthRange}
                  onChange={(e) => setDepthRange(e.target.value)}
                  className="field-input text-xs"
                />
              </div>

              <div>
                <label className="field-label">Survey Vessel</label>
                <input
                  type="text"
                  value={vessel}
                  onChange={(e) => setVessel(e.target.value)}
                  className="field-input text-xs"
                />
              </div>
            </div>

            {/* Validation & Progress Status */}
            {isUploading && (
              <div className="p-3 rounded bg-navy-900 border border-steel-500/40 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="mono-label">Ingestion Pipeline:</span>
                  <span className="mono-value text-status-amber">
                    {uploadStep === 1 ? 'Computing File Checksum (SHA-256)...' :
                     uploadStep === 2 ? 'Validating Navigation & Geometry Telemetry...' :
                     'Enqueuing for 14-Engine Processing...'}
                  </span>
                </div>
                <div className="metric-bar-track">
                  <div
                    className="metric-bar-fill bg-steel-500 transition-all duration-300"
                    style={{ width: `${(uploadStep / 3) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={handleStartUpload}
                disabled={isUploading}
                className="btn-primary flex items-center gap-2 py-2 px-6"
              >
                <Play size={13} />
                {isUploading ? 'Admitting Survey Data...' : 'Start Ingestion & Analysis'}
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
