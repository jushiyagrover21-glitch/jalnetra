// ============================================================
// JALNETRA — Settings & Sensor Calibration
// /pages/Settings.tsx
// System configuration, detection thresholds, and audit diagnostics
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon, Sliders, Shield, Database,
  Cpu, CheckCircle2, RefreshCw, Key, Save
} from 'lucide-react';
import { AppContext } from '../components/layout/AppContext';

export default function Settings() {
  const ctx = useContext(AppContext);
  const reviewerName = ctx?.reviewerName || 'S. Murthy';
  const setReviewerName = ctx?.setReviewerName || (() => {});

  const [abstentionThreshold, setAbstentionThreshold] = useState<number>(0.40);
  const [criticalPriorityThreshold, setCriticalPriorityThreshold] = useState<number>(0.82);
  const [nadirMaskWidth, setNadirMaskWidth] = useState<number>(12);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(true);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="flex flex-col gap-4 p-4 min-h-0 bg-navy-950 text-text-primary">
      {/* ---- Page Header ---- */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-2">
            <SettingsIcon size={18} className="text-steel-400" />
            <h2 className="text-base font-semibold text-text-primary tracking-wide uppercase">
              System Configuration &amp; Calibration
            </h2>
          </div>
          <p className="text-xxs text-text-muted mt-0.5 font-mono">
            Model Weights · Ingest Filters · Audit Diagnostics
          </p>
        </div>

        <button
          onClick={handleSave}
          className="btn-primary flex items-center gap-1.5 py-1.5"
        >
          <Save size={13} />
          {savedSuccess ? 'Settings Saved!' : 'Save Configuration'}
        </button>
      </div>

      {/* ---- Settings Grid ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* AI Inference & Decision Thresholds */}
        <div className="panel p-4 space-y-4">
          <div className="flex items-center gap-2 border-b border-steel-700/30 pb-2">
            <Cpu size={14} className="text-steel-400" />
            <span className="panel-title">Inference &amp; Abstention Engine</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-text-secondary">Responsible AI Abstention Cutoff</span>
                <span className="mono-value">{(abstentionThreshold * 100).toFixed(0)}% Confidence</span>
              </div>
              <input
                type="range"
                min="0.20"
                max="0.60"
                step="0.05"
                value={abstentionThreshold}
                onChange={(e) => setAbstentionThreshold(Number(e.target.value))}
                className="w-full accent-steel-500 h-1 bg-navy-800"
              />
              <p className="text-xxs text-text-muted mt-1">
                Predictions below this confidence trigger automatic ABSTAIN state instead of forced classification.
              </p>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-text-secondary">CRITICAL Priority Threshold</span>
                <span className="mono-value">{(criticalPriorityThreshold * 100).toFixed(0)}% Score</span>
              </div>
              <input
                type="range"
                min="0.70"
                max="0.95"
                step="0.01"
                value={criticalPriorityThreshold}
                onChange={(e) => setCriticalPriorityThreshold(Number(e.target.value))}
                className="w-full accent-steel-500 h-1 bg-navy-800"
              />
              <p className="text-xxs text-text-muted mt-1">
                Contacts above this combined priority score receive highest tactical review priority.
              </p>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-text-secondary">Nadir Gap Artifact Suppression Width</span>
                <span className="mono-value">{nadirMaskWidth} pixels</span>
              </div>
              <input
                type="range"
                min="4"
                max="24"
                value={nadirMaskWidth}
                onChange={(e) => setNadirMaskWidth(Number(e.target.value))}
                className="w-full accent-steel-500 h-1 bg-navy-800"
              />
            </div>
          </div>
        </div>

        {/* Reviewer Profile & Cryptography */}
        <div className="panel p-4 space-y-4">
          <div className="flex items-center gap-2 border-b border-steel-700/30 pb-2">
            <Shield size={14} className="text-steel-400" />
            <span className="panel-title">Operator Profile &amp; Audit Keys</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="field-label">Active Reviewer Name</label>
              <input
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                className="field-input text-xs"
              />
              <p className="text-xxs text-text-muted mt-1">
                This name is embedded in every cryptographic audit trail event signature.
              </p>
            </div>

            <div>
              <label className="field-label">Local Model Weights File</label>
              <div className="p-2 rounded bg-navy-900 border border-steel-700/20 font-mono text-xxs text-steel-300">
                models/jalnetra_yolov8_sss_v1.0.2.onnx (64.2 MB)
              </div>
            </div>

            <div>
              <label className="field-label">Audit Keypair (Ed25519)</label>
              <div className="p-2 rounded bg-navy-900 border border-steel-700/20 font-mono text-xxs text-text-muted truncate">
                pub: ed25519:3f98a2e104b99812cc089fa012...
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
