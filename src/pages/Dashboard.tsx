// ============================================================
// JALNETRA — Command Centre Dashboard
// Main page composition
// SIH 2026 | Team Jalnetra
// ============================================================

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Radio } from 'lucide-react';
import KpiCards from '../components/dashboard/KpiCards';
import SonarMap from '../components/dashboard/SonarMap';
import CandidatePopup from '../components/dashboard/CandidatePopup';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import { SURVEYS, CANDIDATES } from '../data/mockData';

interface DashboardProps {
  setCurrentPage: (page: string) => void;
  setDemoRunning: (v: boolean) => void;
  onOpenEvidence: (id: string) => void;
}

// Count candidates by priority
function countByPriority(priority: string): number {
  return CANDIDATES.filter((c) => c.priority === priority).length;
}

const Dashboard: React.FC<DashboardProps> = ({
  setCurrentPage,
  setDemoRunning,
  onOpenEvidence,
}) => {
  const [selectedSurveyId, setSelectedSurveyId] = useState<string>(SURVEYS[0].id);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);

  const handleLaunchDemo = () => {
    setDemoRunning(true);
    setCurrentPage('pipeline');
  };

  const handleCandidateClick = (id: string) => {
    setSelectedCandidateId(id);
  };

  const handlePopupClose = () => {
    setSelectedCandidateId(null);
  };

  const handleOpenEvidence = (id: string) => {
    setSelectedCandidateId(null);
    onOpenEvidence(id);
  };

  const selectedSurvey = SURVEYS.find((s) => s.id === selectedSurveyId);

  const criticalCount = countByPriority('CRITICAL');
  const highCount     = countByPriority('HIGH');
  const mediumCount   = countByPriority('MEDIUM');
  const lowCount      = countByPriority('LOW');

  return (
    <motion.div
      className="flex flex-col gap-4 p-4 min-h-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      {/* ── Header Row ── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-text-primary tracking-wide">
            Command Centre
          </h2>
          <p className="text-xxs text-text-muted mt-0.5 font-mono uppercase tracking-widest">
            JALNETRA · Sonar Intelligence Platform · SIH 2026
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Survey selector */}
          <div className="flex items-center gap-2">
            <label className="field-label mb-0 whitespace-nowrap">Survey</label>
            <select
              className="field-select w-56"
              value={selectedSurveyId}
              onChange={(e) => setSelectedSurveyId(e.target.value)}
            >
              {SURVEYS.map((sv) => (
                <option key={sv.id} value={sv.id}>
                  {sv.id} — {sv.name.slice(0, 28)}
                </option>
              ))}
            </select>
          </div>

          {/* Launch Demo */}
          <button
            className="btn-primary flex items-center gap-2"
            onClick={handleLaunchDemo}
          >
            <Play size={12} />
            Launch Demo Analysis
          </button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <KpiCards />

      {/* ── Main Grid ── */}
      <div className="grid gap-4" style={{ gridTemplateColumns: '3fr 2fr' }}>

        {/* Left — Sonar Map */}
        <div className="panel overflow-hidden">
          <div className="panel-header">
            <div className="flex items-center gap-2">
              <Radio size={12} className="text-steel-500" />
              <span className="panel-title">Sonar Survey Map</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="dot-green live-dot" />
              <span className="text-xxs text-status-green font-mono">SWEEP ACTIVE</span>
              {selectedSurvey && (
                <span className="mono-id">{selectedSurvey.id}</span>
              )}
            </div>
          </div>
          <div className="relative">
            <SonarMap onCandidateClick={handleCandidateClick} />
            <CandidatePopup
              candidateId={selectedCandidateId}
              onClose={handlePopupClose}
              onOpenEvidence={handleOpenEvidence}
            />
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4">

          {/* Detection Summary */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Detection Summary</span>
              <span className="mono-id">{CANDIDATES.length} contacts</span>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Priority</th>
                  <th className="text-right">Count</th>
                  <th className="text-right">Share</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'CRITICAL', count: criticalCount, cls: 'text-status-red' },
                  { label: 'HIGH',     count: highCount,     cls: 'text-status-amber' },
                  { label: 'MEDIUM',   count: mediumCount,   cls: 'text-steel-300' },
                  { label: 'LOW',      count: lowCount,      cls: 'text-text-muted' },
                ].map((row) => (
                  <tr key={row.label}>
                    <td>
                      <span className={`font-mono text-xxs font-semibold ${row.cls}`}>
                        {row.label}
                      </span>
                    </td>
                    <td className="text-right mono-value">{row.count}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="metric-bar-track w-16">
                          <div
                            className="metric-bar-fill"
                            style={{
                              width: `${(row.count / CANDIDATES.length) * 100}%`,
                              backgroundColor: row.cls.includes('red')   ? '#B93535'
                                             : row.cls.includes('amber') ? '#C68B2A'
                                             : row.cls.includes('300')   ? '#6DC7E8'
                                             : '#4A6580',
                            }}
                          />
                        </div>
                        <span className="text-xxs text-text-muted w-8 text-right">
                          {((row.count / CANDIDATES.length) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Activity Feed */}
          <ActivityFeed />

          {/* System Status */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">System Status</span>
              <span className="flex items-center gap-1.5">
                <span className="dot-green" />
                <span className="text-xxs text-status-green font-mono">OPERATIONAL</span>
              </span>
            </div>
            <div className="p-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {[
                { label: 'Model Version',   value: 'JALNETRA-v1.0.2' },
                { label: 'Pipeline Ver.',   value: 'JP-2.3.1' },
                { label: 'Last Processed',  value: '2026-08-24 06:25' },
                { label: 'Coverage Total',  value: '842 km²' },
                { label: 'Avg Processing',  value: '11.4 min/survey' },
                { label: 'Reviewer Acc.',   value: '89.0%' },
              ].map((item) => (
                <div key={item.label}>
                  <p className="mono-label">{item.label}</p>
                  <p className="mono-value text-xxs">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
