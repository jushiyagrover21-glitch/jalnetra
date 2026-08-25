// ============================================================
// JALNETRA — Top Header Bar
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useState, useEffect } from 'react';
import { Bell, User, ChevronRight } from 'lucide-react';
import { useAppContext } from './AppContext';

// ---- Page label map -----------------------------------------

const PAGE_LABELS: Record<string, string> = {
  dashboard:        'Command Centre',
  surveys:          'Sonar Surveys',
  'detection-queue':'Detection Queue',
  evidence:         'Evidence Packets',
  review:           'Review Centre',
  audit:            'Audit Trail',
  analytics:        'Analytics',
  map:              'Priority Map',
  learning:         'Continual Learning',
  settings:         'Settings',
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
  const { currentPage } = useAppContext();
  const now = useLiveClock();
  const pageLabel = PAGE_LABELS[currentPage] ?? currentPage;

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

      {/* ── Right: Status + User + Bell ── */}
      <div className="flex items-center gap-3">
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
            ALL SYSTEMS OPERATIONAL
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
          <span className="text-xs font-medium">S. Murthy</span>
        </div>

        {/* Bell with badge */}
        <div className="relative">
          <button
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
        </div>
      </div>
    </header>
  );
}
