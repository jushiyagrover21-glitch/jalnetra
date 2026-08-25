// ============================================================
// JALNETRA — Continual Learning & Model Governance
// /pages/ContinualLearning.tsx
// Governed dataset updates & model retraining cycle from field feedback
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React from 'react';
import { motion } from 'framer-motion';
import {
  RefreshCw, ShieldCheck, Database, CheckCircle2,
  AlertTriangle, GitBranch, ArrowRight, Lock
} from 'lucide-react';
import { CANDIDATES } from '../data/mockData';

export default function ContinualLearning() {
  const verifiedInField = CANDIDATES.filter(c => c.fieldConfirmed);

  return (
    <div className="flex flex-col gap-4 p-4 min-h-0 bg-navy-950 text-text-primary">
      {/* ---- Page Header ---- */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-2">
            <RefreshCw size={18} className="text-steel-400" />
            <h2 className="text-base font-semibold text-text-primary tracking-wide uppercase">
              Continual Learning &amp; Governed Retraining
            </h2>
          </div>
          <p className="text-xxs text-text-muted mt-0.5 font-mono">
            E14 Continual Learning Module · Field Feedback Verification Loop
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge-ok">Model: JALNETRA-v1.0.2</span>
          <span className="badge-medium">Retraining Ready</span>
        </div>
      </div>

      {/* ---- Workflow Diagram: 5-Stage Governed Loop ---- */}
      <div className="panel p-4">
        <span className="panel-title mb-3 block">Governed AI Retraining Lifecycle</span>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative">
          {[
            { step: '01', title: 'Field Confirmation', desc: 'Dive/ROV physical ground truth validation', icon: ShieldCheck, status: 'Active' },
            { step: '02', title: 'Verified Labels', desc: 'Cryptographic quarantine & schema validation', icon: CheckCircle2, status: 'Enforced' },
            { step: '03', title: 'Governed Dataset', desc: 'Version-controlled acoustic benchmark store', icon: Database, status: '6,280 samples' },
            { step: '04', title: 'Model Retraining', desc: 'Offline supervised fine-tuning & weight regularization', icon: GitBranch, status: 'v1.0.2' },
            { step: '05', title: 'Improved Detection', desc: 'Benchmarked against standard SSS test sweeps', icon: RefreshCw, status: '+6.0% F1' },
          ].map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="p-3 rounded bg-navy-900 border border-steel-700/30 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center text-xxs mono-label mb-1">
                    <span>STAGE {s.step}</span>
                    <span className="text-steel-300 font-bold">{s.status}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-xs font-bold text-text-primary">
                    <Icon size={13} className="text-steel-400 shrink-0" />
                    <span>{s.title}</span>
                  </div>
                  <p className="text-xxs text-text-muted mt-1 leading-snug">
                    {s.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---- Section 2: Model Version History ---- */}
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Model Release &amp; Benchmark Progression</span>
          <span className="mono-label">Offline Training Validation</span>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Model Version</th>
                <th>Release Date</th>
                <th>Training Samples</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1 Score</th>
                <th>Δ vs Baseline</th>
                <th>Deployment Status</th>
              </tr>
            </thead>
            <tbody>
              {[
                { ver: 'v0.8.0', date: 'Mar 2026', samples: '2,400 sonar crops', prec: '81.2%', rec: '77.4%', f1: '0.792', delta: 'Baseline', status: 'Deprecated' },
                { ver: 'v0.9.0', date: 'Jun 2026', samples: '4,100 sonar crops', prec: '85.4%', rec: '82.1%', f1: '0.837', delta: '+5.1% F1', status: 'Archived' },
                { ver: 'v1.0.2', date: 'Aug 2026', samples: '6,280 sonar crops', prec: '89.0%', rec: '87.3%', f1: '0.881', delta: '+6.0% F1', status: 'Current Production' },
              ].map((m) => (
                <tr key={m.ver} className="hover:bg-steel-700/10">
                  <td className="font-mono text-xs font-bold text-steel-300">{m.ver}</td>
                  <td className="text-xxs text-text-muted">{m.date}</td>
                  <td className="font-mono text-xxs text-text-secondary">{m.samples}</td>
                  <td className="font-mono text-xxs text-status-green">{m.prec}</td>
                  <td className="font-mono text-xxs text-status-green">{m.rec}</td>
                  <td className="font-mono text-xs font-bold text-text-primary">{m.f1}</td>
                  <td className="font-mono text-xxs text-steel-400 font-semibold">{m.delta}</td>
                  <td>
                    <span className={m.status.includes('Production') ? 'badge-ok' : 'badge-low'}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---- Section 3: Data Governance Notice & Quarantine Table ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        <div className="lg:col-span-4 panel p-4 bg-navy-900 border border-status-amber/30 space-y-2">
          <div className="flex items-center gap-2 text-status-amber">
            <Lock size={15} />
            <span className="font-bold text-xs uppercase tracking-wider">
              Data Governance Protocol
            </span>
          </div>
          <p className="text-xxs text-text-secondary leading-relaxed">
            To prevent distribution shift and confirmation bias, <strong>only physically confirmed field annotations</strong> are permitted to enter the master retraining dataset.
          </p>
          <p className="text-xxs text-text-muted leading-relaxed">
            Shore-side reviewer decisions remain in quarantine until formal validation by marine dive / ROV inspection teams.
          </p>
        </div>

        <div className="lg:col-span-8 panel flex flex-col">
          <div className="panel-header">
            <span className="panel-title">Field Verified Feedback Queue (Pending Next Retrain Batch)</span>
            <span className="mono-value">{verifiedInField.length} Verified Contacts</span>
          </div>

          <div className="p-2 overflow-y-auto max-h-48">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Target ID</th>
                  <th>Verified Class</th>
                  <th>Depth</th>
                  <th>Field Validator</th>
                  <th>Retrain Status</th>
                </tr>
              </thead>
              <tbody>
                {verifiedInField.slice(0, 5).map(c => (
                  <tr key={c.id}>
                    <td className="font-mono text-xs text-steel-300 font-bold">{c.id}</td>
                    <td className="text-xs text-text-primary">{c.classification}</td>
                    <td className="font-mono text-xxs">{c.depth.toFixed(1)}m</td>
                    <td className="text-xxs text-text-secondary">{c.reviewerName || 'Dive Team Alpha'}</td>
                    <td>
                      <span className="badge-ok">Admitted to v1.1 Batch</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
