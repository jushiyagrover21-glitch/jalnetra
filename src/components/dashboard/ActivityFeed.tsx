// ============================================================
// JALNETRA — Activity Feed
// Live Audit Event Log
// SIH 2026 | Team Jalnetra
// ============================================================

import React from 'react';
import { AUDIT_EVENTS } from '../../data/mockData';
import type { AuditEvent } from '../../types';

const CATEGORY_DOT: Record<AuditEvent['category'], string> = {
  INGEST:     'dot-green',
  PROCESSING: 'w-1.5 h-1.5 rounded-full bg-steel-500',
  DETECTION:  'dot-amber',
  REVIEW:     'dot-red',
  SYSTEM:     'dot-grey',
  LEARNING:   'dot-purple',
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toISOString().substring(11, 19);
}

const ActivityFeed: React.FC = () => {
  const events = AUDIT_EVENTS.slice(-8).reverse();

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Activity Log</span>
        <span className="flex items-center gap-1.5">
          <span className="dot-green live-dot" />
          <span className="text-xxs text-status-green font-mono">LIVE</span>
        </span>
      </div>

      <div className="overflow-y-auto" style={{ maxHeight: 192 }}>
        {events.map((ev, idx) => (
          <div
            key={ev.id}
            className={`flex items-start gap-2.5 px-3 py-2 ${
              idx < events.length - 1 ? 'border-b border-steel-700/15' : ''
            } hover:bg-steel-700/5 transition-colors row-animate`}
            style={{ animationDelay: `${idx * 30}ms` }}
          >
            {/* Timestamp */}
            <span className="mono-label shrink-0 pt-0.5" style={{ fontSize: '0.6rem' }}>
              {formatTime(ev.timestamp)}
            </span>

            {/* Dot */}
            <span className={`${CATEGORY_DOT[ev.category]} shrink-0 mt-1`} />

            {/* Content */}
            <div className="min-w-0 flex-1">
              <p className="text-xs text-text-secondary leading-snug truncate">
                {ev.action}
              </p>
              {(ev.candidateId || ev.surveyId) && (
                <p className="mono-id text-xxs mt-0.5 truncate">
                  {ev.candidateId ?? ev.surveyId}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivityFeed;
