// ============================================================
// JALNETRA — Analytics & Performance Dashboard
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { DAILY_METRICS, CONFIDENCE_BUCKETS } from '../data/mockData';

// ---- Colour constants
const C = {
  grid:     'rgba(26,79,114,0.3)',
  text:     '#7A96B0',
  blue:     '#2A8FBF',
  green:    '#2D9E6B',
  red:      '#B93535',
  amber:    '#C68B2A',
  purple:   '#6B5EA8',
  steel600: '#1A4F72',
  navy700:  '#0F2235',
};

const tooltipStyle = {
  background: C.navy700,
  border: '1px solid rgba(42,143,191,0.3)',
  borderRadius: 4,
  fontSize: 11,
  color: '#D4DDE8',
};

const PROC_DATA = [
  { date: 'Aug 18', minutes: 12.4 },
  { date: 'Aug 19', minutes: 13.1 },
  { date: 'Aug 20', minutes: 11.8 },
  { date: 'Aug 21', minutes: 13.9 },
  { date: 'Aug 22', minutes: 10.6 },
  { date: 'Aug 23', minutes: 11.2 },
  { date: 'Aug 24', minutes: 9.7  },
];

const DONUT_DATA = [
  { name: 'Known',   value: 42, color: C.blue   },
  { name: 'Unknown', value:  8, color: C.purple  },
  { name: 'Abstain', value:  3, color: C.red     },
];

interface StatCardProps { label: string; value: string; sub?: string; color?: string }
function StatCard({ label, value, sub, color = C.blue }: StatCardProps) {
  return (
    <div className="panel" style={{ padding: '14px 18px', flex: 1 }}>
      <p className="panel-title" style={{ marginBottom: 6 }}>{label}</p>
      <p style={{ fontSize: 26, fontWeight: 700, color, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.5px' }}>{value}</p>
      {sub && <p style={{ fontSize: 10, color: C.text, marginTop: 4 }}>{sub}</p>}
    </div>
  );
}

export default function Analytics() {
  const REVIEW_DATA = DAILY_METRICS.map(d => ({
    date:      d.date,
    Confirmed: d.confirmed,
    Rejected:  d.rejected,
    Uncertain: d.uncertain,
    Pending:   d.candidates - d.confirmed - d.rejected - d.uncertain,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, color: '#D4DDE8' }}>

      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#D4DDE8', marginBottom: 3 }}>
            Analytics &amp; Performance
          </h1>
          <p style={{ fontSize: 11, color: C.text }}>From thousands of sonar frames to actionable evidence.</p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <span style={{ fontSize: 10, color: C.text, padding: '4px 10px', border: '1px solid rgba(26,79,114,0.5)', borderRadius: 3 }}>Survey: SV-2026-0892</span>
          <span style={{ fontSize: 10, color: C.text, padding: '4px 10px', border: '1px solid rgba(26,79,114,0.5)', borderRadius: 3 }}>JALNETRA-v1.0.2</span>
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{ display: 'flex', gap: 12 }}>
        <StatCard label="Total Detections (7d)" value="297"  sub="Across all processed surveys"   color={C.blue}   />
        <StatCard label="Confirmed Contacts"     value="170"  sub="Operator-reviewed and verified" color={C.green}  />
        <StatCard label="Awaiting Review"        value="84"   sub="Pending analyst decision"       color={C.amber}  />
        <StatCard label="Field Confirmed"        value="43"   sub="Physical dive/ROV verification" color={C.purple} />
      </div>

      {/* Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

        {/* Chart 1 — Detection Volume */}
        <div className="panel">
          <div className="panel-header"><span className="panel-title">Detection Volume — 7-Day Trend</span></div>
          <div style={{ padding: '12px 8px 8px 0' }}>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={DAILY_METRICS} margin={{ top: 4, right: 12, bottom: 0, left: -10 }}>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: C.text }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: C.text }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 10, color: C.text }} iconSize={8} />
                <Line type="monotone" dataKey="candidates" name="Candidates" stroke={C.blue}  strokeWidth={1.5} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="confirmed"  name="Confirmed"  stroke={C.green} strokeWidth={1.5} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="rejected"   name="Rejected"   stroke={C.red}   strokeWidth={1.5} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2 — Donut */}
        <div className="panel">
          <div className="panel-header"><span className="panel-title">Classification Distribution — Current Survey</span></div>
          <div style={{ padding: '8px', display: 'flex', alignItems: 'center', gap: 24 }}>
            <ResponsiveContainer width={180} height={200}>
              <PieChart>
                <Pie data={DONUT_DATA} cx="50%" cy="50%" innerRadius={52} outerRadius={76} dataKey="value" paddingAngle={2}>
                  {DONUT_DATA.map((entry, idx) => <Cell key={idx} fill={entry.color} stroke="none" />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {DONUT_DATA.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, display: 'inline-block', flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: C.text }}>{d.name}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#D4DDE8', marginLeft: 'auto', minWidth: 24, textAlign: 'right' }}>{d.value}</span>
                </div>
              ))}
              <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid rgba(26,79,114,0.4)' }}>
                <span style={{ fontSize: 10, color: C.text }}>Total: </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#D4DDE8' }}>53 candidates</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

        {/* Chart 3 — Confidence Distribution */}
        <div className="panel">
          <div className="panel-header"><span className="panel-title">Confidence Distribution</span></div>
          <div style={{ padding: '12px 8px 8px 0' }}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={CONFIDENCE_BUCKETS} margin={{ top: 4, right: 12, bottom: 0, left: -10 }}>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 10, fill: C.text }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: C.text }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Contacts" fill={C.steel600} radius={[2,2,0,0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4 — Review Decision Breakdown */}
        <div className="panel">
          <div className="panel-header"><span className="panel-title">Review Decision Breakdown — Daily</span></div>
          <div style={{ padding: '12px 8px 8px 0' }}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={REVIEW_DATA} margin={{ top: 4, right: 12, bottom: 0, left: -10 }}>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: C.text }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: C.text }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 10, color: C.text }} iconSize={8} />
                <Bar dataKey="Confirmed" stackId="a" fill={C.green}    maxBarSize={36} />
                <Bar dataKey="Rejected"  stackId="a" fill={C.red}      maxBarSize={36} />
                <Bar dataKey="Uncertain" stackId="a" fill={C.amber}    maxBarSize={36} />
                <Bar dataKey="Pending"   stackId="a" fill={C.steel600} radius={[2,2,0,0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

        {/* Chart 5 — Processing Time Trend */}
        <div className="panel">
          <div className="panel-header"><span className="panel-title">Processing Time Trend (per survey, minutes)</span></div>
          <div style={{ padding: '12px 8px 8px 0' }}>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={PROC_DATA} margin={{ top: 4, right: 12, bottom: 0, left: -10 }}>
                <defs>
                  <linearGradient id="procFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={C.blue} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={C.blue} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: C.text }} tickLine={false} axisLine={false} />
                <YAxis domain={[8, 16]} tick={{ fontSize: 10, fill: C.text }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} min`, 'Processing Time']} />
                <Area type="monotone" dataKey="minutes" stroke={C.blue} strokeWidth={1.5} fill="url(#procFill)" dot={{ r: 2, fill: C.blue }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 6 — Reviewer Quality Metrics */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="panel-header"><span className="panel-title">Reviewer Quality Metrics</span></div>
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
            {[
              { label: 'Reviewer Inter-rater Agreement', value: '89.0%', color: C.green, bar: 89   },
              { label: 'False Positive Rate',            value: '8.2%',  color: C.amber, bar: 8.2  },
              { label: 'Field Confirmation Rate',        value: '73.0%', color: C.blue,  bar: 73   },
            ].map(({ label, value, color, bar }) => (
              <div key={label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
                  <span style={{ fontSize: 11, color: C.text }}>{label}</span>
                  <span style={{ fontSize: 16, fontWeight: 700, color, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
                </div>
                <div className="metric-bar-track">
                  <div className="metric-bar-fill" style={{ width: `${bar}%`, background: color }} />
                </div>
              </div>
            ))}
            <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid rgba(26,79,114,0.3)', fontSize: 10, color: C.text }}>
              Based on 128 processed surveys · 3 active reviewers
            </div>
          </div>
        </div>
      </div>

      {/* Impact Statement */}
      <div className="panel" style={{ padding: '14px 20px', borderColor: 'rgba(42,143,191,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: 12, color: '#D4DDE8', fontWeight: 600, marginBottom: 3 }}>
            84% reduction in manual sonar review workload — verified across 128 processed surveys.
          </p>
          <p style={{ fontSize: 10, color: C.text }}>
            Time-per-contact reduced from ~47 min (manual) to ~8 min (AI-assisted review). Accuracy maintained above 89% inter-rater agreement.
          </p>
        </div>
        <div style={{ flexShrink: 0, marginLeft: 24 }}>
          <span style={{ fontSize: 10, padding: '3px 8px', background: 'rgba(198,139,42,0.1)', border: '1px solid rgba(198,139,42,0.3)', color: C.amber, borderRadius: 3, whiteSpace: 'nowrap' }}>
            SIMULATED DEMO DATA
          </span>
        </div>
      </div>

    </div>
  );
}
