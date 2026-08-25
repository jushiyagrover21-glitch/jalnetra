// ============================================================
// JALNETRA — Top Header Bar
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useState, useEffect } from 'react';
import { Bell, User, ChevronRight, Volume2, VolumeX, Sparkles, X, CheckCircle, Shield } from 'lucide-react';
import { useAppContext } from './AppContext';
import { toggleAudio, isAudioEnabled, playSonarPing } from '../../utils/audio';

// ---- Page label map -----------------------------------------

const PAGE_LABELS: Record<string, string> = {
  dashboard:        'Command Centre',
  surveys:          'Sonar Surveys',
  'detection-queue':'Detection Queue',
  detections:       'Detection Queue',
  evidence:         'Evidence Packets',
  review:           'Review Centre',
  audit:            'Audit Trail',
  analytics:        'Analytics',
  priority:         'Priority Map',
  map:              'Priority Map',
  learning:         'Continual Learning',
  viewer:           'Sonar Swath Viewer',
  settings:         'Settings & Calibration',
};

// ---- Live clock ---------------------------------------------

function useLiveClock() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

// ---- Header -------------------------------------------------

export default function Header() {
  const { currentPage, reviewerName, setCurrentPage, setDemoRunning } = useAppContext();
  const now = useLiveClock();
  const pageLabel = PAGE_LABELS[currentPage] ?? currentPage;

  const [soundOn, setSoundOn] = useState(() => isAudioEnabled());
  const [showNotifications, setShowNotifications] = useState(false);

  const handleToggleSound = () => {
    const next = toggleAudio();
    setSoundOn(next);
    if (next) playSonarPing(880, 0.2, 0.05);
  };

  const handleStartDemo = () => {
    setDemoRunning(true);
    setCurrentPage('pipeline');
  };

  return (
    <header
      className="fixed top-0 z-30 flex items-center justify-between px-4"
      style={{
        left: '220px',
        right: 0,
        height: '48px',
        background: '#091522',
        borderBottom: '1px solid rgba(26,79,114,0.3)',
      }}
    >
      {/* ── Left: Breadcrumb ── */}
      <div className="flex items-center gap-1.5 text-xs text-text-muted">
        <span className="font-mono tracking-wide" style={{ color: '#4A6580' }}>
          JALNETRA
        </span>
        <ChevronRight size={11} className="text-text-muted opacity-50" />
        <span className="text-text-secondary font-medium">{pageLabel}</span>
      </div>

      {/* ── Centre: System Clock ── */}
      <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center leading-tight">
        <span
          className="font-mono font-medium"
          style={{ fontSize: '13px', color: '#D4DDE8', letterSpacing: '0.06em' }}
        >
          {formatTime(now)}
        </span>
        <span
          className="font-mono"
          style={{ fontSize: '9px', color: '#4A6580', letterSpacing: '0.08em' }}
        >
          {formatDate(now)} IST
        </span>
      </div>

      {/* ── Right: Status + Audio + Demo Quick Trigger + User + Bell ── */}
      <div className="flex items-center gap-3">
        {/* Quick Demo Trigger */}
        <button
          onClick={handleStartDemo}
          className="btn-secondary py-1 px-2.5 flex items-center gap-1.5 text-xxs font-mono"
          title="Run 12-Stage Automated Demo Pipeline"
        >
          <Sparkles size={11} className="text-status-amber" />
          <span>Demo Flow</span>
        </button>

        {/* Sonar Audio Toggle */}
        <button
          onClick={handleToggleSound}
          className={`btn-icon p-1.5 ${soundOn ? 'text-steel-300' : 'text-text-muted'}`}
          title={soundOn ? 'Hydrophone Audio: On' : 'Hydrophone Audio: Muted'}
        >
          {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
        </button>

        {/* System status */}
        <div className="flex items-center gap-1.5">
          <span className="dot-green live-dot" />
          <span
            style={{
              fontSize: '9px',
              fontWeight: 600,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: '#2D9E6B',
            }}
          >
            OPERATIONAL
          </span>
        </div>

        {/* Vertical divider */}
        <div
          style={{
            width: '1px',
            height: '18px',
            background: 'rgba(26,79,114,0.4)',
          }}
        />

        {/* Reviewer name */}
        <div className="flex items-center gap-1.5 text-text-secondary">
          <User size={12} className="text-text-muted" />
          <span className="text-xs font-medium">{reviewerName}</span>
        </div>

        {/* Bell with badge */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(s => !s)}
            className="flex items-center justify-center w-7 h-7 rounded border border-steel-700/30
                       text-text-muted hover:text-text-secondary hover:bg-navy-600/40
                       transition-colors duration-150"
          >
            <Bell size={13} />
          </button>
          <span
            className="absolute -top-1 -right-1 flex items-center justify-center
                       rounded-full font-mono font-semibold text-white"
            style={{
              width: '14px',
              height: '14px',
              fontSize: '8px',
              background: '#B93535',
            }}
          >
            3
          </span>

          {/* Notifications Dropdown Panel */}
          {showNotifications && (
            <div className="absolute right-0 top-9 w-72 panel bg-navy-900 border border-steel-500 shadow-2xl p-3 space-y-2 z-50">
              <div className="flex justify-between items-center border-b border-steel-700/30 pb-1.5">
                <span className="panel-title">System Alerts</span>
                <button onClick={() => setShowNotifications(false)} className="text-text-muted hover:text-white">
                  <X size={12} />
                </button>
              </div>

              <div className="space-y-1.5 text-xxs">
                <div className="p-2 rounded bg-navy-950 border border-steel-700/20">
                  <div className="flex items-center gap-1.5 text-status-amber font-semibold">
                    <span className="dot-amber" />
                    <span>8 Critical Contacts Queued</span>
                  </div>
                  <p className="text-text-muted mt-0.5">High priority contacts awaiting immediate reviewer confirmation.</p>
                </div>

                <div className="p-2 rounded bg-navy-950 border border-steel-700/20">
                  <div className="flex items-center gap-1.5 text-status-green font-semibold">
                    <CheckCircle size={11} />
                    <span>Survey SV-2026-0892 QC Passed</span>
                  </div>
                  <p className="text-text-muted mt-0.5">17,614 frames successfully admitted to pipeline.</p>
                </div>

                <div className="p-2 rounded bg-navy-950 border border-steel-700/20">
                  <div className="flex items-center gap-1.5 text-status-purple font-semibold">
                    <Shield size={11} />
                    <span>Audit Chain Hash Verified</span>
                  </div>
                  <p className="text-text-muted mt-0.5">15 blocks validated against local SQLite ledger.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
