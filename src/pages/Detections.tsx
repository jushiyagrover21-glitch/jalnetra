// ============================================================
// JALNETRA — Detection Queue Page
// /pages/Detections.tsx
// Full candidate queue with filtering, sorting, and quick stats
// ============================================================

import React, { useState, useMemo, useContext } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Filter, ChevronDown, AlertTriangle,
  CheckCircle, XCircle, HelpCircle, Eye, Check, X,
} from 'lucide-react';
import AppContext from '../components/layout/AppContext';
import { CANDIDATES } from '../data/mockData';
import type { Candidate, Priority, ObjectClass, ReviewStatus } from '../types';

// ----------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

const priorityColor: Record<Priority, string> = {
  CRITICAL: 'text-status-red',
  HIGH:     'text-status-amber',
  MEDIUM:   'text-steel-300',
  LOW:      'text-text-muted',
};

const priorityBorderColor: Record<Priority, string> = {
  CRITICAL: 'border-l-2 border-status-red',
  HIGH:     'border-l-2 border-status-amber',
  MEDIUM:   '',
  LOW:      '',
};

const priorityBadge: Record<Priority, string> = {
  CRITICAL: 'badge-high',
  HIGH:     'badge-medium',
  MEDIUM:   'badge-low',
  LOW:      'badge-unknown',
};

const statusBadge: Record<string, string> = {
  AWAITING:          'badge-unknown',
  CONFIRMED:         'badge-ok',
  REJECTED:          'badge-high',
  UNCERTAIN:         'badge-medium',
  FIELD_VERIFICATION:'badge-unknown',
};

const objClassBadge: Record<ObjectClass, string> = {
  KNOWN:   'badge-ok',
  UNKNOWN: 'badge-unknown',
  ABSTAIN: 'badge-medium',
};

// ----------------------------------------------------------------
// Sub-components
// ----------------------------------------------------------------

interface MetricBarProps { label: string; value: number; color?: string; }
const MetricBar: React.FC<MetricBarProps> = ({ label, value, color }) => {
  const fillColor = color
    ?? (value >= 0.7 ? 'bg-status-green' : value >= 0.4 ? 'bg-status-amber' : 'bg-status-red');
  return (
    <div className="flex items-center gap-2">
      <span className="mono-label w-24 shrink-0">{label}</span>
      <div className="metric-bar-track flex-1">
        <div
          className={`metric-bar-fill ${fillColor}`}
          style={{ width: `${Math.round(value * 100)}%` }}
        />
      </div>
      <span className="mono-value w-9 text-right">{pct(value)}</span>
    </div>
  );
};

// ----------------------------------------------------------------
// Detection Card
// ----------------------------------------------------------------

interface DetectionCardProps {
  candidate: Candidate;
  onViewEvidence: (id: string) => void;
}

const DetectionCard: React.FC<DetectionCardProps> = ({ candidate, onViewEvidence }) => {
  const c = candidate;
  const isSpecial = c.objectClass === 'UNKNOWN' || c.objectClass === 'ABSTAIN';
  const specialBorder = isSpecial ? 'border-l-2 border-status-purple' : priorityBorderColor[c.priority];

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`panel mb-2 overflow-hidden ${specialBorder}`}
    >
      {/* Top bar */}
      <div className="panel-header py-2">
        <div className="flex items-center gap-2">
          <span className="mono-id">{c.id}</span>
          <span className={priorityBadge[c.priority]}>{c.priority}</span>
          {isSpecial && (
            <span className="badge-unknown flex items-center gap-1">
              <AlertTriangle size={9} />
              {c.objectClass}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className={statusBadge[c.status]}>{c.status.replace('_', ' ')}</span>
          <span className="mono-label">{new Date(c.timestamp).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-3 space-y-2.5">
        {/* Row 1 — Classification + confidence + anomaly */}
        <div className="flex items-center gap-4 flex-wrap">
          <div>
            <span className="mono-label">Classification</span>
            <div className={`text-xs font-medium mt-0.5 ${isSpecial ? 'text-status-purple' : 'text-text-primary'}`}>
              {c.classification}
            </div>
          </div>
          <div>
            <span className="mono-label">Calib. Conf.</span>
            <div className={`text-sm font-semibold mt-0.5 font-mono ${
              c.calibratedConf >= 0.8 ? 'text-status-green'
              : c.calibratedConf >= 0.55 ? 'text-status-amber'
              : 'text-status-red'
            }`}>{pct(c.calibratedConf)}</div>
          </div>
          <div>
            <span className="mono-label">Anomaly Score</span>
            <div className="text-xs font-mono mt-0.5 text-text-secondary">{c.anomalyScore.toFixed(3)}</div>
          </div>
          <div className="ml-auto">
            <span className={`${objClassBadge[c.objectClass]} text-xs`}>{c.objectClass}</span>
          </div>
        </div>

        {/* Row 2 — Location + depth */}
        <div className="flex items-center gap-4 flex-wrap">
          <div>
            <span className="mono-label">Location</span>
            <div className="mono-value mt-0.5">
              {c.lat.toFixed(5)}°N {c.lon.toFixed(5)}°E
            </div>
          </div>
          <div>
            <span className="mono-label">Depth</span>
            <div className="mono-value mt-0.5">{c.depth.toFixed(1)} m</div>
          </div>
          <div>
            <span className="mono-label">Dimensions</span>
            <div className="mono-value mt-0.5">
              {c.contactDimensions.width.toFixed(1)} × {c.contactDimensions.height.toFixed(1)} m
            </div>
          </div>
          <div>
            <span className="mono-label">Shadow</span>
            <div className="mono-value mt-0.5">{c.shadowLength.toFixed(1)} m</div>
          </div>
        </div>

        {/* ABSTAIN / UNKNOWN recommendation */}
        {isSpecial && (
          <div className="flex items-center gap-2 text-status-purple bg-status-purple/8 border border-status-purple/20 rounded px-3 py-1.5">
            <AlertTriangle size={11} className="shrink-0" />
            <span className="text-xxs font-medium uppercase tracking-wider">
              System recommends field verification — {c.objectClass === 'ABSTAIN' ? 'Insufficient evidence for classification' : 'Unknown object class — no known-class match'}
            </span>
          </div>
        )}

        {/* Mini metric bars */}
        <div className="space-y-1 pt-1">
          <MetricBar label="Objectness"   value={c.objectnessScore} />
          <MetricBar label="Known Match"  value={c.knownClassMatch} />
          <MetricBar label="Novelty"      value={c.noveltyScore} />
          <MetricBar label="Localisation" value={c.localizationConf} />
          <MetricBar label="Image Quality" value={c.imageQuality} />
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 pt-1.5 border-t border-steel-700/20">
          <button
            onClick={() => onViewEvidence(c.id)}
            className="btn-primary flex items-center gap-1.5 py-1.5"
          >
            <Eye size={11} /> Review Evidence
          </button>
          {c.status === 'AWAITING' && (
            <>
              <button className="btn-success flex items-center gap-1.5 py-1.5">
                <Check size={11} /> Accept
              </button>
              <button className="btn-danger flex items-center gap-1.5 py-1.5">
                <X size={11} /> Reject
              </button>
              <button className="btn-secondary flex items-center gap-1.5 py-1.5">
                <HelpCircle size={11} /> Uncertain
              </button>
            </>
          )}
          {c.status !== 'AWAITING' && (
            <span className="text-xxs text-text-muted ml-1">
              {c.reviewerName ? `Reviewed by ${c.reviewerName}` : 'System classification'}
            </span>
          )}
          <span className="ml-auto mono-label">Frame #{c.frameIndex}</span>
        </div>
      </div>
    </motion.div>
  );
};

// ----------------------------------------------------------------
// Quick Stats Panel
// ----------------------------------------------------------------

const CONFIDENCE_BUCKETS_LOCAL = [
  { range: '90–100%', count: 14, color: 'bg-status-green' },
  { range: '80–90%',  count: 18, color: 'bg-status-green' },
  { range: '70–80%',  count: 11, color: 'bg-steel-500' },
  { range: '60–70%',  count: 6,  color: 'bg-status-amber' },
  { range: '50–60%',  count: 3,  color: 'bg-status-amber' },
  { range: '<50%',    count: 1,  color: 'bg-status-red' },
];
const TOTAL_CONF = 53;

const QuickStats: React.FC<{ filtered: Candidate[] }> = ({ filtered }) => {
  const known   = filtered.filter(c => c.objectClass === 'KNOWN').length;
  const unknown = filtered.filter(c => c.objectClass === 'UNKNOWN').length;
  const abstain = filtered.filter(c => c.objectClass === 'ABSTAIN').length;
  const awaiting   = filtered.filter(c => c.status === 'AWAITING').length;
  const confirmed  = filtered.filter(c => c.status === 'CONFIRMED').length;
  const rejected   = filtered.filter(c => c.status === 'REJECTED').length;
  const uncertain  = filtered.filter(c => c.status === 'UNCERTAIN').length;
  const fieldVer   = filtered.filter(c => c.status === 'FIELD_VERIFICATION').length;
  const critical   = filtered.filter(c => c.priority === 'CRITICAL').length;
  const high       = filtered.filter(c => c.priority === 'HIGH').length;
  const medium     = filtered.filter(c => c.priority === 'MEDIUM').length;
  const low        = filtered.filter(c => c.priority === 'LOW').length;

  return (
    <div className="space-y-3">
      {/* Summary counts */}
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Queue Summary</span>
          <span className="mono-value">{filtered.length} / 53</span>
        </div>
        <div className="p-3 space-y-2">
          <div className="flex justify-between items-center">
            <span className="mono-label">Known Class</span>
            <span className="mono-value text-status-green">{known}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="mono-label">Unknown / OOD</span>
            <span className="mono-value text-status-purple">{unknown}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="mono-label">Abstain</span>
            <span className="mono-value text-status-amber">{abstain}</span>
          </div>
        </div>
      </div>

      {/* Review status */}
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Review Status</span>
        </div>
        <div className="p-3 space-y-2">
          {([
            ['Awaiting',   awaiting,  'text-text-secondary'],
            ['Confirmed',  confirmed, 'text-status-green'],
            ['Rejected',   rejected,  'text-status-red'],
            ['Uncertain',  uncertain, 'text-status-amber'],
            ['Field Verif.', fieldVer, 'text-status-purple'],
          ] as [string, number, string][]).map(([label, count, cls]) => (
            <div key={label} className="flex justify-between items-center">
              <span className="mono-label">{label}</span>
              <span className={`mono-value ${cls}`}>{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Priority breakdown */}
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Priority Distribution</span>
        </div>
        <div className="p-3 space-y-2">
          {([
            ['CRITICAL', critical, 'bg-status-red'],
            ['HIGH',     high,     'bg-status-amber'],
            ['MEDIUM',   medium,   'bg-steel-500'],
            ['LOW',      low,      'bg-text-muted'],
          ] as [string, number, string][]).map(([label, count, color]) => (
            <div key={label} className="flex items-center gap-2">
              <span className="mono-label w-16">{label}</span>
              <div className="metric-bar-track flex-1">
                <div
                  className={`metric-bar-fill ${color}`}
                  style={{ width: `${Math.round((count / Math.max(filtered.length, 1)) * 100)}%` }}
                />
              </div>
              <span className="mono-value w-4 text-right">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Confidence distribution */}
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Confidence Distribution</span>
          <span className="mono-label">all 53</span>
        </div>
        <div className="p-3 space-y-1.5">
          {CONFIDENCE_BUCKETS_LOCAL.map(({ range, count, color }) => (
            <div key={range} className="flex items-center gap-2">
              <span className="mono-label w-16">{range}</span>
              <div className="metric-bar-track flex-1">
                <div
                  className={`metric-bar-fill ${color}`}
                  style={{ width: `${Math.round((count / TOTAL_CONF) * 100)}%` }}
                />
              </div>
              <span className="mono-value w-4 text-right">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Survey info */}
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Survey</span>
        </div>
        <div className="p-3 space-y-1.5">
          {([
            ['ID',       'SV-2026-0892'],
            ['Sensor',   'EdgeTech 4125'],
            ['Location', 'BoB Sector-7'],
            ['Vessel',   'Samudra Prabha'],
            ['Operator', 'R. Krishnan'],
            ['Model',    'JALNETRA-v1.0.2'],
          ] as [string, string][]).map(([label, value]) => (
            <div key={label} className="flex justify-between items-start">
              <span className="mono-label">{label}</span>
              <span className="mono-value text-right max-w-32 truncate" title={value}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------
// Filter pill button
// ----------------------------------------------------------------

interface PillProps {
  label: string;
  active: boolean;
  onClick: () => void;
}
const Pill: React.FC<PillProps> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`text-xxs font-semibold uppercase tracking-wider px-2.5 py-1 rounded border transition-colors duration-150 ${
      active
        ? 'bg-steel-600/30 border-steel-500/50 text-steel-300'
        : 'bg-transparent border-steel-700/30 text-text-muted hover:text-text-secondary hover:border-steel-700/50'
    }`}
  >
    {label}
  </button>
);

// ----------------------------------------------------------------
// Main Detections Page
// ----------------------------------------------------------------

type SortKey = 'priority' | 'confidence' | 'depth';
type PriorityFilter = 'ALL' | Priority;
type ObjFilter = 'ALL' | ObjectClass;
type StatusFilter = 'ALL' | ReviewStatus;

const PRIORITY_ORDER: Record<Priority, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

const Detections: React.FC = () => {
  const ctx = useContext(AppContext);
  if (!ctx) return null;
  const { setCurrentPage, setSelectedCandidateId } = ctx;

  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('ALL');
  const [objFilter, setObjFilter]           = useState<ObjFilter>('ALL');
  const [statusFilter, setStatusFilter]     = useState<StatusFilter>('ALL');
  const [sortKey, setSortKey]               = useState<SortKey>('priority');
  const [searchQuery, setSearchQuery]       = useState('');

  const filtered = useMemo(() => {
    let list = [...CANDIDATES];

    if (priorityFilter !== 'ALL') list = list.filter(c => c.priority === priorityFilter);
    if (objFilter !== 'ALL')      list = list.filter(c => c.objectClass === objFilter);
    if (statusFilter !== 'ALL')   list = list.filter(c => c.status === statusFilter);

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.classification.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      if (sortKey === 'priority')    return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (sortKey === 'confidence')  return b.calibratedConf - a.calibratedConf;
      if (sortKey === 'depth')       return a.depth - b.depth;
      return 0;
    });

    return list;
  }, [priorityFilter, objFilter, statusFilter, sortKey, searchQuery]);

  const handleViewEvidence = (id: string) => {
    setSelectedCandidateId(id);
    setCurrentPage('evidence');
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-navy-950 px-5 py-4 gap-4">
      {/* ---- Page header ---------------------------------------- */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-base font-semibold text-text-primary tracking-tight uppercase">
              Detection Queue
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="badge-ok">SV-2026-0892</span>
              <span className="mono-label">Bay of Bengal Sector-7</span>
              <span className="dot-green live-dot" />
              <span className="mono-label text-status-green">COMPLETE</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Filter size={12} className="text-text-muted" />
          <span className="mono-label">53 candidates</span>
          <div className="w-px h-4 bg-steel-700/30" />
          <span className="mono-label text-status-amber">31 awaiting review</span>
        </div>
      </div>

      {/* ---- Filter bar ----------------------------------------- */}
      <div className="panel p-2.5">
        <div className="flex flex-wrap gap-x-4 gap-y-2 items-center">
          {/* Priority */}
          <div className="flex items-center gap-1.5">
            <span className="mono-label shrink-0">Priority:</span>
            {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as PriorityFilter[]).map(p => (
              <Pill key={p} label={p} active={priorityFilter === p} onClick={() => setPriorityFilter(p)} />
            ))}
          </div>
          <div className="w-px h-4 bg-steel-700/30 hidden sm:block" />
          {/* Object class */}
          <div className="flex items-center gap-1.5">
            <span className="mono-label shrink-0">Class:</span>
            {(['ALL', 'KNOWN', 'UNKNOWN', 'ABSTAIN'] as ObjFilter[]).map(o => (
              <Pill key={o} label={o} active={objFilter === o} onClick={() => setObjFilter(o)} />
            ))}
          </div>
          <div className="w-px h-4 bg-steel-700/30 hidden sm:block" />
          {/* Status */}
          <div className="flex items-center gap-1.5">
            <span className="mono-label shrink-0">Status:</span>
            {(['ALL', 'AWAITING', 'CONFIRMED', 'REJECTED', 'UNCERTAIN'] as StatusFilter[]).map(s => (
              <Pill key={s} label={s} active={statusFilter === s} onClick={() => setStatusFilter(s as StatusFilter)} />
            ))}
          </div>
          <div className="w-px h-4 bg-steel-700/30 hidden sm:block" />
          {/* Sort */}
          <div className="flex items-center gap-1.5">
            <span className="mono-label shrink-0">Sort:</span>
            {([
              ['priority',   'Priority ↓'],
              ['confidence', 'Confidence ↓'],
              ['depth',      'Depth ↓'],
            ] as [SortKey, string][]).map(([key, label]) => (
              <Pill key={key} label={label} active={sortKey === key} onClick={() => setSortKey(key)} />
            ))}
          </div>
          {/* Search */}
          <div className="ml-auto flex items-center gap-1.5 relative">
            <Search size={11} className="absolute left-2.5 text-text-muted pointer-events-none" />
            <input
              className="field-input w-48 pl-7 py-1.5"
              placeholder="Search ID or class…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ---- Two-column layout ---------------------------------- */}
      <div className="flex gap-4 flex-1 min-h-0 overflow-hidden">
        {/* Left: card list */}
        <div className="flex-1 overflow-y-auto min-w-0" style={{ flexBasis: '65%' }}>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-text-muted">
              <Search size={24} className="mb-3 opacity-40" />
              <span className="text-sm">No candidates match current filters</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="mono-label">{filtered.length} candidates shown</span>
                <span className="mono-label">sorted by {sortKey}</span>
              </div>
              {filtered.map(candidate => (
                <DetectionCard
                  key={candidate.id}
                  candidate={candidate}
                  onViewEvidence={handleViewEvidence}
                />
              ))}
            </>
          )}
        </div>

        {/* Right: quick stats */}
        <div className="overflow-y-auto shrink-0" style={{ width: '300px', minWidth: '260px' }}>
          <QuickStats filtered={filtered} />
        </div>
      </div>
    </div>
  );
};

export default Detections;
