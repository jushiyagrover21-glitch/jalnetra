// ============================================================
// JALNETRA — Human-in-the-Loop Review Centre
// /pages/ReviewCentre.tsx
// Operational review decision console with immutable audit recording
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, XCircle, HelpCircle, MapPin, AlertTriangle,
  Shield, FileText, Send, Clock, User, Check, ArrowRight
} from 'lucide-react';
import { AppContext } from '../components/layout/AppContext';
import SonarCanvas from '../components/sonar/SonarCanvas';
import { CANDIDATES, AUDIT_EVENTS } from '../data/mockData';
import type { Candidate, ReviewStatus } from '../types';

export default function ReviewCentre() {
  const ctx = useContext(AppContext);
  const selectedCandidateId = ctx?.selectedCandidateId || 'JL-00482';
  const setSelectedCandidateId = ctx?.setSelectedCandidateId || (() => {});
  const setCurrentPage = ctx?.setCurrentPage || (() => {});
  const reviewerName = ctx?.reviewerName || 'S. Murthy';

  // Local candidate list to support interactive simulated status updates
  const [candidatesList, setCandidatesList] = useState<Candidate[]>(CANDIDATES);
  const [activeId, setActiveId] = useState<string>(selectedCandidateId);
  const [selectedDecision, setSelectedDecision] = useState<ReviewStatus | null>(null);
  const [reviewerComment, setReviewerComment] = useState<string>('');
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [decisionSuccess, setDecisionSuccess] = useState<boolean>(false);

  const activeCandidate = candidatesList.find(c => c.id === activeId) || candidatesList[0];
  const awaitingCandidates = candidatesList.filter(c => c.status === 'AWAITING');

  const handleSelectCandidate = (id: string) => {
    setActiveId(id);
    setSelectedCandidateId(id);
    setSelectedDecision(null);
    setReviewerComment('');
    setDecisionSuccess(false);
  };

  const handleTriggerDecision = (decision: ReviewStatus) => {
    setSelectedDecision(decision);
    setShowConfirmModal(true);
  };

  const handleConfirmDecision = () => {
    if (!selectedDecision) return;

    // Update candidate in local state
    setCandidatesList(prev => prev.map(c => {
      if (c.id === activeId) {
        return {
          ...c,
          status: selectedDecision,
          reviewerName,
          reviewerNote: reviewerComment || 'Verified against side-scan sonar signature.',
          fieldConfirmed: selectedDecision === 'FIELD_VERIFICATION',
        };
      }
      return c;
    }));

    // Add event to audit trail (simulated)
    const newEvent = {
      id: `AE-${String(AUDIT_EVENTS.length + 1).padStart(3, '0')}`,
      timestamp: new Date().toISOString(),
      user: reviewerName,
      action: `Contact ${activeId} marked ${selectedDecision} — ${activeCandidate.classification}`,
      candidateId: activeId,
      surveyId: activeCandidate.surveyId,
      modelVersion: 'JALNETRA-v1.0.2',
      processingVersion: 'JP-2.3.1',
      eventHash: `sha256:${Math.random().toString(16).substring(2, 10)}${Math.random().toString(16).substring(2, 10)}...`,
      category: 'REVIEW' as const,
      severity: selectedDecision === 'REJECTED' ? 'WARN' as const : 'INFO' as const,
    };
    AUDIT_EVENTS.unshift(newEvent);

    setShowConfirmModal(false);
    setDecisionSuccess(true);
  };

  return (
    <div className="flex flex-col gap-4 p-4 min-h-0 bg-navy-950 text-text-primary">
      {/* ---- Page Header ---- */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-text-primary tracking-wide uppercase">
            Human-in-the-Loop Review Centre
          </h2>
          <p className="text-xxs text-text-muted mt-0.5 font-mono">
            Shore-Side Decision Support &amp; Verification Console · Reviewer: {reviewerName}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge-medium font-mono">{awaitingCandidates.length} Awaiting Review</span>
          <button
            onClick={() => setCurrentPage('audit')}
            className="btn-secondary flex items-center gap-1.5 py-1.5"
          >
            <Shield size={12} />
            View Audit Trail
          </button>
        </div>
      </div>

      {/* ---- Two-Panel Review Layout ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* ── Left Panel (4 cols) : Awaiting Queue ── */}
        <div className="lg:col-span-4 panel flex flex-col h-[700px]">
          <div className="panel-header">
            <span className="panel-title">Awaiting Review Queue</span>
            <span className="mono-label">{awaitingCandidates.length} Packets</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-steel-700/20 p-1">
            {candidatesList.slice(0, 20).map((c) => {
              const isSelected = c.id === activeId;
              return (
                <div
                  key={c.id}
                  onClick={() => handleSelectCandidate(c.id)}
                  className={`p-3 cursor-pointer transition-colors rounded ${
                    isSelected ? 'bg-steel-700/30 border-l-2 border-steel-400' : 'hover:bg-navy-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="mono-id font-bold">{c.id}</span>
                    <span className={
                      c.priority === 'CRITICAL' ? 'badge-high' :
                      c.priority === 'HIGH' ? 'badge-medium' : 'badge-low'
                    }>
                      {c.priority}
                    </span>
                  </div>

                  <div className="text-xs font-medium text-text-primary mt-1 truncate">
                    {c.classification}
                  </div>

                  <div className="flex items-center justify-between mt-2 text-xxs">
                    <span className="mono-label">Conf: {(c.calibratedConf * 100).toFixed(1)}%</span>
                    <span className={
                      c.status === 'CONFIRMED' ? 'badge-ok' :
                      c.status === 'REJECTED' ? 'badge-high' :
                      c.status === 'UNCERTAIN' ? 'badge-medium' :
                      c.status === 'FIELD_VERIFICATION' ? 'badge-unknown' : 'badge-unknown'
                    }>
                      {c.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Right Panel (8 cols) : Focused Candidate Inspection & Decision ── */}
        <div className="lg:col-span-8 panel flex flex-col h-[700px] overflow-y-auto">
          <div className="panel-header">
            <div className="flex items-center gap-2">
              <span className="panel-title">Inspection Dossier:</span>
              <span className="mono-id font-bold">{activeCandidate.id}</span>
              <span className={
                activeCandidate.priority === 'CRITICAL' ? 'badge-high' :
                activeCandidate.priority === 'HIGH' ? 'badge-medium' : 'badge-low'
              }>
                {activeCandidate.priority}
              </span>
            </div>

            <button
              onClick={() => setCurrentPage('evidence')}
              className="text-xxs font-mono text-steel-300 hover:text-white flex items-center gap-1"
            >
              Open Full Packet <ArrowRight size={10} />
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* Success Alert Banner */}
            <AnimatePresence>
              {decisionSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 rounded bg-status-green/15 border border-status-green/30 flex items-center justify-between text-xs text-status-green"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle size={15} />
                    <span>Decision for <strong>{activeCandidate.id}</strong> recorded in immutable audit log.</span>
                  </div>
                  <span className="font-mono text-xxs">SHA-256 Chain Appended</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sonar View Crop */}
            <div className="rounded border border-steel-700/40 bg-black overflow-hidden shadow-inner flex flex-col items-center">
              <SonarCanvas
                candidateId={activeCandidate.id}
                width={640}
                height={230}
                mode="overlay"
                showBoxes={true}
              />
              <div className="w-full bg-navy-900/90 px-3 py-1.5 flex justify-between items-center text-xxs mono-label border-t border-steel-700/30">
                <span>Frame #{activeCandidate.frameIndex} · 900 kHz CHIRP</span>
                <span>Depth: {activeCandidate.depth.toFixed(1)}m · Dimensions: {activeCandidate.contactDimensions.width.toFixed(1)}m × {activeCandidate.contactDimensions.height.toFixed(1)}m</span>
              </div>
            </div>

            {/* AI Assessment Breakdown Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 rounded bg-navy-900/80 border border-steel-700/20">
                <span className="mono-label text-xxs">Classification</span>
                <p className="text-xs font-bold text-text-primary mt-0.5">{activeCandidate.classification}</p>
                <span className="text-xxs text-text-muted">Path: {activeCandidate.objectClass}</span>
              </div>
              <div className="p-3 rounded bg-navy-900/80 border border-steel-700/20">
                <span className="mono-label text-xxs">Calibrated Confidence</span>
                <p className="text-lg font-bold font-mono text-status-green mt-0.5">
                  {(activeCandidate.calibratedConf * 100).toFixed(1)}%
                </p>
                <span className="text-xxs text-text-muted">Platt-scaled fusion</span>
              </div>
              <div className="p-3 rounded bg-navy-900/80 border border-steel-700/20">
                <span className="mono-label text-xxs">Anomaly Score</span>
                <p className="text-lg font-bold font-mono text-status-amber mt-0.5">
                  {activeCandidate.anomalyScore.toFixed(2)}
                </p>
                <span className="text-xxs text-text-muted">OOD Mahalanobis distance</span>
              </div>
            </div>

            {/* Path Distinction Box */}
            <div className={`p-3 rounded border ${
              activeCandidate.objectClass === 'KNOWN'
                ? 'bg-steel-700/10 border-steel-500/30'
                : 'bg-status-purple/10 border-status-purple/30'
            }`}>
              <div className="flex items-center gap-2">
                <span className="mono-label font-bold text-xxs">
                  {activeCandidate.objectClass === 'KNOWN' ? 'KNOWN OBJECT PATH' : 'UNKNOWN / ANOMALY PATH'}
                </span>
                <span className="text-xxs text-text-muted">· Specialist Engine E7/E8</span>
              </div>
              <p className="text-xxs text-text-secondary mt-1 leading-relaxed">
                {activeCandidate.objectClass === 'KNOWN'
                  ? 'Contact matches morphological acoustic profile of known marine debris. High objectness and valid acoustic shadow return.'
                  : 'Contact exhibits novel acoustic structure or insufficient classification evidence. Human reviewer decision takes precedent.'}
              </p>
            </div>

            {/* Decision Buttons Form */}
            <div className="pt-2 border-t border-steel-700/20 space-y-3">
              <span className="panel-title">Reviewer Decision</span>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <button
                  onClick={() => handleTriggerDecision('CONFIRMED')}
                  className="btn-success py-2.5 flex items-center justify-center gap-1.5"
                >
                  <CheckCircle size={13} />
                  Confirm Contact
                </button>
                <button
                  onClick={() => handleTriggerDecision('REJECTED')}
                  className="btn-danger py-2.5 flex items-center justify-center gap-1.5"
                >
                  <XCircle size={13} />
                  Reject (False Alarm)
                </button>
                <button
                  onClick={() => handleTriggerDecision('UNCERTAIN')}
                  className="btn-secondary py-2.5 flex items-center justify-center gap-1.5"
                >
                  <HelpCircle size={13} />
                  Mark Uncertain
                </button>
                <button
                  onClick={() => handleTriggerDecision('FIELD_VERIFICATION')}
                  className="btn-secondary py-2.5 flex items-center justify-center gap-1.5 text-status-purple border-status-purple/40 hover:bg-status-purple/10"
                >
                  <MapPin size={13} />
                  Request Dive Check
                </button>
              </div>

              <div>
                <label className="field-label">Reviewer Operational Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={reviewerComment}
                  onChange={(e) => setReviewerComment(e.target.value)}
                  placeholder="Enter specific remarks regarding seabed context, acoustic shadow validation, or dive instructions..."
                  className="field-input text-xs w-full resize-none"
                />
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* ── Confirmation Modal Dialog ── */}
      <AnimatePresence>
        {showConfirmModal && selectedDecision && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="panel max-w-md w-full bg-navy-900 border border-steel-500 shadow-2xl p-5 space-y-4"
            >
              <div className="flex items-center gap-2 text-status-amber">
                <Shield size={18} />
                <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary">
                  Confirm Audit Record Entry
                </h3>
              </div>

              <div className="p-3 bg-navy-950 rounded border border-steel-700/30 text-xs space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-text-muted">Target ID:</span>
                  <span className="text-steel-300 font-bold">{activeCandidate.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Decision:</span>
                  <span className="text-text-primary font-bold">{selectedDecision}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Signatory:</span>
                  <span className="text-text-primary">{reviewerName}</span>
                </div>
              </div>

              <div className="p-3 bg-status-amber/10 border border-status-amber/30 rounded text-xxs text-status-amber leading-relaxed">
                <strong>Important Notice:</strong> This decision will be permanently appended to the tamper-evident SHA-256 audit ledger. Confirmed labels feed into the continual learning pipeline only after physical field validation.
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleConfirmDecision}
                  className="btn-primary flex-1 py-2"
                >
                  Commit Decision to Ledger
                </button>
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="btn-secondary flex-1 py-2"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
