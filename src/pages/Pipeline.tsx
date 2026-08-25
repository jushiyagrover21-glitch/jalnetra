// ============================================================
// JALNETRA — Pipeline.tsx
// Processing pipeline animation page.
// Displays 12 stages with sequential timed animation.
// ============================================================

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, Loader2, Clock, AlertCircle, ChevronRight,
  SkipForward, RefreshCw, ArrowRight
} from 'lucide-react';
import { PIPELINE_STAGES } from '../data/mockData';
import { useAppContext } from '../components/layout/AppContext';
import type { PipelineStage } from '../types';

// ---- Stage state type augmented with local runtime status ----
type StageRuntime = PipelineStage & {
  runtimeStatus: 'PENDING' | 'RUNNING' | 'COMPLETE' | 'ERROR';
  startedAt?: number;
  completedAt?: number;
};

function initStages(): StageRuntime[] {
  return PIPELINE_STAGES.map(s => ({ ...s, runtimeStatus: 'PENDING' }));
}

// ---- Dot component ----
function StatusDot({ status }: { status: StageRuntime['runtimeStatus'] }) {
  if (status === 'COMPLETE') return <span className="dot-green" />;
  if (status === 'RUNNING')  return <span className="dot-amber live-dot" />;
  if (status === 'ERROR')    return <span className="dot-red" />;
  return <span className="dot-grey" />;
}

// ---- Status icon ----
function StatusIcon({ status }: { status: StageRuntime['runtimeStatus'] }) {
  if (status === 'COMPLETE') return <CheckCircle size={13} className="text-status-green" />;
  if (status === 'RUNNING')  return <Loader2 size={13} className="text-status-amber animate-spin" />;
  if (status === 'ERROR')    return <AlertCircle size={13} className="text-status-red" />;
  return <Clock size={13} className="text-text-muted" />;
}

// ---- Format duration ----
function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

// ---- Overall progress ----
function calcProgress(stages: StageRuntime[]): number {
  const done = stages.filter(s => s.runtimeStatus === 'COMPLETE').length;
  return Math.round((done / stages.length) * 100);
}

// ---- Summary panel ----
function SummaryPanel({ onViewQueue }: { onViewQueue: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="panel mt-6"
    >
      <div className="panel-header">
        <span className="panel-title flex items-center gap-2">
          <CheckCircle size={12} className="text-status-green" />
          Pipeline Complete — SV-2026-0892
        </span>
        <span className="badge-ok">ALL STAGES NOMINAL</span>
      </div>
      <div className="p-5 grid grid-cols-2 gap-x-10 gap-y-3">
        <div className="col-span-2 grid grid-cols-3 gap-4 pb-4 border-b border-steel-700/20">
          {[
            { label: 'Frames Ingested', val: '18,420' },
            { label: 'Passed QC', val: '17,614' },
            { label: 'Candidates Proposed', val: '327' },
          ].map(({ label, val }) => (
            <div key={label}>
              <p className="mono-label mb-0.5">{label}</p>
              <p className="font-mono text-sm text-text-primary font-semibold">{val}</p>
            </div>
          ))}
        </div>

        <div className="col-span-2 grid grid-cols-3 gap-4 py-3 border-b border-steel-700/20">
          {[
            { label: 'Known-Class Contacts', val: '42' },
            { label: 'OOD / Anomaly Contacts', val: '11' },
            { label: 'Evidence Packets Generated', val: '53' },
          ].map(({ label, val }) => (
            <div key={label}>
              <p className="mono-label mb-0.5">{label}</p>
              <p className="font-mono text-sm text-text-primary font-semibold">{val}</p>
            </div>
          ))}
        </div>

        <div className="col-span-2 grid grid-cols-4 gap-4 py-3 border-b border-steel-700/20">
          {[
            { label: 'Critical', val: '8', cls: 'text-status-red' },
            { label: 'High', val: '29', cls: 'text-status-amber' },
            { label: 'Medium', val: '12', cls: 'text-steel-300' },
            { label: 'Low', val: '4', cls: 'text-text-secondary' },
          ].map(({ label, val, cls }) => (
            <div key={label}>
              <p className="mono-label mb-0.5">{label}</p>
              <p className={`font-mono text-sm font-semibold ${cls}`}>{val}</p>
            </div>
          ))}
        </div>

        <div className="col-span-2 flex items-center justify-between pt-3">
          <div className="flex gap-8">
            <div>
              <p className="mono-label mb-0.5">Total Processing Time</p>
              <p className="mono-value">11m 24s</p>
            </div>
            <div>
              <p className="mono-label mb-0.5">Model</p>
              <p className="mono-value">JALNETRA-v1.0.2</p>
            </div>
            <div>
              <p className="mono-label mb-0.5">Processing Version</p>
              <p className="mono-value">JP-2.3.1</p>
            </div>
          </div>
          <button onClick={onViewQueue} className="btn-primary flex items-center gap-2">
            View Detection Queue
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ---- Main Pipeline component ----
export default function Pipeline() {
  const { state, setDemoRunning, setPage } = useAppContext();
  const [stages, setStages] = useState<StageRuntime[]>(initStages);
  const [allComplete, setAllComplete] = useState(false);
  const [running, setRunning] = useState(false);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimeouts = () => {
    timeoutsRef.current.forEach(t => clearTimeout(t));
    timeoutsRef.current = [];
  };

  const runPipeline = useCallback((instant = false) => {
    clearAllTimeouts();
    setStages(initStages());
    setAllComplete(false);
    setRunning(true);

    let cumulativeDelay = 0;

    PIPELINE_STAGES.forEach((stage, idx) => {
      const startDelay = instant ? 0 : cumulativeDelay;
      const endDelay   = instant ? 0 : cumulativeDelay + stage.durationMs;

      // Mark RUNNING
      const t1 = setTimeout(() => {
        setStages(prev => prev.map((s, i) =>
          i === idx ? { ...s, runtimeStatus: 'RUNNING', startedAt: Date.now() } : s
        ));
        // Smooth scroll
        if (!instant) {
          stageRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, startDelay);

      // Mark COMPLETE
      const t2 = setTimeout(() => {
        setStages(prev => prev.map((s, i) =>
          i === idx ? { ...s, runtimeStatus: 'COMPLETE', completedAt: Date.now() } : s
        ));
        if (idx === PIPELINE_STAGES.length - 1) {
          setAllComplete(true);
          setRunning(false);
          setDemoRunning(false);
        }
      }, endDelay + (instant ? 0 : 80));

      timeoutsRef.current.push(t1, t2);
      cumulativeDelay += stage.durationMs + 80;
    });
  }, [setDemoRunning]);

  // Auto-start when demoRunning becomes true
  useEffect(() => {
    if (state.demoRunning && !running && !allComplete) {
      runPipeline(false);
    }
  }, [state.demoRunning]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => clearAllTimeouts(), []); // cleanup on unmount

  const handleSkip = () => {
    clearAllTimeouts();
    runPipeline(true);
  };

  const handleReset = () => {
    clearAllTimeouts();
    setStages(initStages());
    setAllComplete(false);
    setRunning(false);
    setDemoRunning(false);
  };

  const progress = calcProgress(stages);

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-5">
      {/* ---- Header ---- */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-base font-semibold text-text-primary tracking-wide uppercase">
              Processing Pipeline
            </h1>
            <span className="badge-ok">SV-2026-0892</span>
            {running && <span className="badge-medium animate-pulse">RUNNING</span>}
            {allComplete && <span className="badge-ok">COMPLETE</span>}
          </div>
          <p className="text-text-muted text-xs font-mono">
            SV-2026-0892 — Bay of Bengal Sector-7 Survey · JALNETRA-v1.0.2 · JP-2.3.1
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!running && !allComplete && (
            <button
              className="btn-primary flex items-center gap-2"
              onClick={() => { setDemoRunning(true); runPipeline(false); }}
            >
              <RefreshCw size={12} />
              Run Pipeline
            </button>
          )}
          {running && (
            <button className="btn-secondary flex items-center gap-2" onClick={handleSkip}>
              <SkipForward size={12} />
              Skip to Results
            </button>
          )}
          {allComplete && (
            <button className="btn-secondary flex items-center gap-2" onClick={handleReset}>
              <RefreshCw size={12} />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ---- Overall progress bar ---- */}
      <div className="panel mb-5 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="mono-label">Overall Completion</span>
          <span className="mono-value">{progress}%</span>
        </div>
        <div className="metric-bar-track">
          <div
            className="metric-bar-fill bg-steel-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-xxs text-text-muted font-mono">
          <span>{stages.filter(s => s.runtimeStatus === 'COMPLETE').length} / {stages.length} stages</span>
          <span>
            {running
              ? `Processing: Stage ${stages.findIndex(s => s.runtimeStatus === 'RUNNING') + 1}`
              : allComplete
              ? 'All stages complete'
              : 'Awaiting start'}
          </span>
        </div>
      </div>

      {/* ---- Stage list ---- */}
      <div className="panel flex-1">
        <div className="panel-header">
          <span className="panel-title">Pipeline Stages</span>
          <span className="mono-label">12 stages · Sequential execution</span>
        </div>

        <div className="divide-y divide-steel-700/15">
          {stages.map((stage, idx) => {
            const isActive   = stage.runtimeStatus === 'RUNNING';
            const isComplete = stage.runtimeStatus === 'COMPLETE';
            const isPending  = stage.runtimeStatus === 'PENDING';

            return (
              <div
                key={stage.id}
                ref={el => { stageRefs.current[idx] = el; }}
                className={[
                  'px-4 py-3 transition-colors duration-300',
                  isActive   ? 'bg-status-amber/5 step-completing'       : '',
                  isComplete ? 'bg-status-green/5'                       : '',
                  isPending  ? 'opacity-40'                              : '',
                ].join(' ')}
              >
                <div className="flex items-center gap-3">
                  {/* Stage number */}
                  <span className="font-mono text-xxs text-text-muted w-6 text-right flex-shrink-0">
                    {String(stage.id).padStart(2, '0')}
                  </span>

                  {/* Status dot */}
                  <StatusDot status={stage.runtimeStatus} />

                  {/* Stage name */}
                  <span className={[
                    'text-xs font-medium flex-1',
                    isComplete ? 'text-text-primary' : isActive ? 'text-status-amber' : 'text-text-secondary',
                  ].join(' ')}>
                    {stage.name}
                  </span>

                  {/* Running label */}
                  {isActive && (
                    <span className="text-xxs font-mono text-status-amber animate-pulse">
                      Processing...
                    </span>
                  )}

                  {/* Metric output */}
                  {isComplete && stage.metric && (
                    <span className="font-mono text-xxs text-steel-300 bg-steel-700/20 px-2 py-0.5 rounded">
                      {stage.metric}
                    </span>
                  )}

                  {/* Status icon */}
                  <StatusIcon status={stage.runtimeStatus} />

                  {/* Duration */}
                  <span className="font-mono text-xxs text-text-muted w-12 text-right flex-shrink-0">
                    {isComplete || isActive ? formatDuration(stage.durationMs) : '—'}
                  </span>
                </div>

                {/* Detail row */}
                <AnimatePresence>
                  {(isActive || isComplete) && stage.detail && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-1.5 ml-9 flex items-center gap-2"
                    >
                      <ChevronRight size={10} className="text-text-muted flex-shrink-0" />
                      <span className="text-xxs text-text-muted font-mono">{stage.detail}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---- Summary panel on completion ---- */}
      <AnimatePresence>
        {allComplete && (
          <SummaryPanel onViewQueue={() => setPage('review')} />
        )}
      </AnimatePresence>
    </div>
  );
}
