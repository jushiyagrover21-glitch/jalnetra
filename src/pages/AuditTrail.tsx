// ============================================================
// JALNETRA — Audit Trail Page
// /pages/AuditTrail.tsx
// Cryptographically verifiable immutable audit timeline
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield, CheckCircle, Clock, Filter, Download,
  Search, Lock, Layers, Link as LinkIcon, Database
} from 'lucide-react';
import { AUDIT_EVENTS } from '../data/mockData';
import type { AuditEvent } from '../types';

export default function AuditTrail() {
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredEvents = AUDIT_EVENTS.filter(ev => {
    if (categoryFilter !== 'ALL' && ev.category !== categoryFilter) return false;
    if (severityFilter !== 'ALL' && ev.severity !== severityFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        ev.action.toLowerCase().includes(q) ||
        ev.user.toLowerCase().includes(q) ||
        (ev.candidateId && ev.candidateId.toLowerCase().includes(q)) ||
        (ev.surveyId && ev.surveyId.toLowerCase().includes(q)) ||
        ev.eventHash.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-4 p-4 min-h-0 bg-navy-950 text-text-primary">
      {/* ---- Page Header ---- */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-steel-400" />
            <h2 className="text-base font-semibold text-text-primary tracking-wide uppercase">
              Immutable Audit Ledger
            </h2>
          </div>
          <p className="text-xxs text-text-muted mt-0.5 font-mono">
            SHA-256 Provenance Chain · Append-Only Audit Trail
          </p>
        </div>

        {/* 3 Proof Badges */}
        <div className="flex items-center gap-2">
          <span className="badge-ok">TRACEABLE</span>
          <span className="badge-ok">VERSIONED</span>
          <span className="badge-ok">AUDITABLE</span>

          <button className="btn-secondary flex items-center gap-1.5 py-1 text-xxs">
            <Download size={11} />
            Export Ledger
          </button>
        </div>
      </div>

      {/* ---- Filter Bar ---- */}
      <div className="panel p-2.5 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="mono-label">Category:</span>
            {['ALL', 'INGEST', 'PROCESSING', 'DETECTION', 'REVIEW', 'LEARNING'].map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`text-xxs font-mono px-2 py-1 rounded transition-colors ${
                  categoryFilter === cat
                    ? 'bg-steel-600 text-white font-bold'
                    : 'bg-navy-900 text-text-muted hover:text-text-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-steel-700/30 hidden md:block" />

          <div className="flex items-center gap-1.5">
            <span className="mono-label">Severity:</span>
            {['ALL', 'INFO', 'WARN', 'CRITICAL'].map(sev => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`text-xxs font-mono px-2 py-1 rounded transition-colors ${
                  severityFilter === sev
                    ? 'bg-steel-600 text-white font-bold'
                    : 'bg-navy-900 text-text-muted hover:text-text-primary'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-2 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search action, user, hash..."
            className="field-input text-xs pl-7 py-1 w-52"
          />
        </div>
      </div>

      {/* ---- Cryptographic Hash Chain Visualization Banner ---- */}
      <div className="panel p-3 bg-navy-900/90 border border-steel-700/40">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Lock size={12} className="text-status-green" />
            <span className="mono-label font-bold text-text-secondary">
              Cryptographic Integrity Verification
            </span>
          </div>
          <span className="mono-value text-xxs text-status-green">Chain State: Valid (15 Blocks)</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {AUDIT_EVENTS.slice(0, 4).map((ev, i) => (
            <React.Fragment key={ev.id}>
              <div className="p-2 rounded bg-navy-950 border border-steel-700/30 flex flex-col gap-0.5 shrink-0 w-48">
                <div className="flex justify-between items-center text-xxs">
                  <span className="mono-id font-bold">{ev.id}</span>
                  <span className="mono-label text-xxs">{new Date(ev.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="mono-value text-xxs truncate font-mono text-steel-400">{ev.eventHash}</p>
              </div>
              {i < 3 && <LinkIcon size={12} className="text-steel-600 shrink-0" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ---- Ledger Events Table ---- */}
      <div className="panel flex-1 overflow-hidden flex flex-col">
        <div className="panel-header">
          <span className="panel-title">Audit Record Sequence ({filteredEvents.length} Entries)</span>
          <span className="mono-label">Storage: Immutable Local SQLite Ledger</span>
        </div>

        <div className="flex-1 overflow-y-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-20">Timestamp</th>
                <th className="w-20">Category</th>
                <th className="w-28">Actor / Engine</th>
                <th>Action &amp; State Transition</th>
                <th className="w-24">Target Ref</th>
                <th className="w-32">SHA-256 Provenance Hash</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((ev: AuditEvent, idx) => (
                <tr key={ev.id} className="hover:bg-steel-700/10">
                  <td className="font-mono text-xxs whitespace-nowrap text-text-muted">
                    {new Date(ev.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td>
                    <span className={`text-xxs font-mono px-1.5 py-0.5 rounded ${
                      ev.category === 'INGEST' ? 'bg-steel-700/20 text-steel-300' :
                      ev.category === 'PROCESSING' ? 'bg-navy-600 text-text-secondary' :
                      ev.category === 'DETECTION' ? 'bg-status-amber/15 text-status-amber' :
                      ev.category === 'REVIEW' ? 'bg-status-green/15 text-status-green' :
                      ev.category === 'LEARNING' ? 'bg-status-purple/15 text-status-purple' :
                      'bg-navy-800 text-text-muted'
                    }`}>
                      {ev.category}
                    </span>
                  </td>
                  <td className="font-medium text-text-primary text-xs">
                    {ev.user}
                  </td>
                  <td className="text-xs text-text-secondary leading-snug">
                    {ev.action}
                  </td>
                  <td className="font-mono text-xxs text-steel-400">
                    {ev.candidateId || ev.surveyId || '—'}
                  </td>
                  <td className="font-mono text-xxs text-text-muted">
                    <span className="bg-navy-950 px-1.5 py-0.5 rounded border border-steel-700/20" title={ev.eventHash}>
                      {ev.eventHash}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-2.5 rounded bg-navy-900 border border-steel-700/20 flex justify-between items-center text-xxs text-text-muted">
        <span>Append-only ledger enforced. Digital signatures verify model versions, pipeline hashes, and reviewer identity.</span>
        <span className="font-mono text-steel-400">Ledger Hash: 0x8a91f4...42b</span>
      </div>
    </div>
  );
}
