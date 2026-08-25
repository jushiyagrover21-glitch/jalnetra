// ============================================================
// JALNETRA — Candidate Popup
// Map marker click overlay
// SIH 2026 | Team Jalnetra
// ============================================================

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import { CANDIDATES } from '../../data/mockData';

interface CandidatePopupProps {
  candidateId: string | null;
  onClose: () => void;
  onOpenEvidence: (id: string) => void;
}

const PRIORITY_BADGE: Record<string, string> = {
  CRITICAL: 'badge-high',
  HIGH:     'badge-medium',
  MEDIUM:   'badge-low',
  LOW:      'badge-low',
};

const CandidatePopup: React.FC<CandidatePopupProps> = ({
  candidateId,
  onClose,
  onOpenEvidence,
}) => {
  const candidate = candidateId
    ? CANDIDATES.find((c) => c.id === candidateId) ?? null
    : null;

  return (
    <AnimatePresence>
      {candidate && (
        <motion.div
          key={candidate.id}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="absolute top-4 right-4 z-20 panel w-64 shadow-panel"
          style={{ pointerEvents: 'all' }}
        >
          {/* Header */}
          <div className="panel-header">
            <div>
              <p className="panel-title">Contact Detail</p>
              <p className="mono-id mt-0.5">{candidate.id}</p>
            </div>
            <button onClick={onClose} className="btn-icon p-1">
              <X size={12} />
            </button>
          </div>

          {/* Body */}
          <div className="p-3 space-y-2.5">
            {/* Classification */}
            <div>
              <p className="field-label">Classification</p>
              <p className="text-xs text-text-primary leading-tight">
                {candidate.classification}
              </p>
            </div>

            {/* Priority + Class */}
            <div className="flex items-center gap-2">
              <span className={PRIORITY_BADGE[candidate.priority] ?? 'badge-low'}>
                {candidate.priority}
              </span>
              <span className="badge-unknown text-xxs font-mono px-1.5 py-0.5 rounded">
                {candidate.objectClass}
              </span>
            </div>

            {/* Metrics row */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="mono-label">Confidence</p>
                <p className="mono-value">
                  {(candidate.calibratedConf * 100).toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="mono-label">Depth</p>
                <p className="mono-value">{candidate.depth.toFixed(1)} m</p>
              </div>
              <div>
                <p className="mono-label">Latitude</p>
                <p className="mono-value">{candidate.lat.toFixed(5)}°N</p>
              </div>
              <div>
                <p className="mono-label">Longitude</p>
                <p className="mono-value">{candidate.lon.toFixed(5)}°E</p>
              </div>
            </div>

            {/* Dimensions */}
            <div>
              <p className="mono-label">Contact Dims</p>
              <p className="mono-value text-xxs">
                {candidate.contactDimensions.width.toFixed(1)} m ×{' '}
                {candidate.contactDimensions.height.toFixed(1)} m
                &nbsp;·&nbsp;shadow {candidate.shadowLength.toFixed(1)} m
              </p>
            </div>

            {/* Status */}
            <div>
              <p className="mono-label">Review Status</p>
              <p className="text-xxs text-text-secondary">{candidate.status}</p>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <button
                className="btn-primary flex-1 flex items-center justify-center gap-1.5"
                onClick={() => onOpenEvidence(candidate.id)}
              >
                <ExternalLink size={10} />
                View Evidence
              </button>
              <button className="btn-secondary flex-1" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CandidatePopup;
