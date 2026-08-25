// ============================================================
// JALNETRA — KPI Cards
// Operational metrics display
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React from 'react';
import { motion } from 'framer-motion';
import { KPI } from '../../data/mockData';

interface KpiItem {
  id: string;
  title: string;
  value: string | number;
  unit?: string;
  trend: string;
  trendPositive: boolean;
  highlight?: 'normal' | 'amber' | 'blue';
}

const KPI_LIST: KpiItem[] = [
  {
    id: 'surveys',
    title: 'Surveys Processed',
    value: KPI.surveysProcessed,
    unit: 'surveys',
    trend: '+12% vs last cycle',
    trendPositive: true,
    highlight: 'normal',
  },
  {
    id: 'coverage',
    title: 'Sonar Coverage',
    value: `${KPI.sonarCoverageKm2}`,
    unit: 'km²',
    trend: '+148 km² sector-7',
    trendPositive: true,
    highlight: 'normal',
  },
  {
    id: 'candidates',
    title: 'Candidates Detected',
    value: KPI.candidatesDetected.toLocaleString(),
    unit: 'contacts',
    trend: '327 this survey',
    trendPositive: true,
    highlight: 'normal',
  },
  {
    id: 'high-priority',
    title: 'High Priority',
    value: KPI.highPriority,
    unit: 'critical / high',
    trend: 'Requires dive check',
    trendPositive: false,
    highlight: 'amber',
  },
  {
    id: 'awaiting-review',
    title: 'Awaiting Review',
    value: KPI.awaitingReview,
    unit: 'unconfirmed packets',
    trend: '31 in current queue',
    trendPositive: false,
    highlight: 'amber',
  },
];

export const KpiCards: React.FC = () => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {KPI_LIST.map((item, idx) => {
        const isAmber = item.highlight === 'amber';
        const topBorder = isAmber
          ? 'border-t-2 border-t-status-amber'
          : 'border-t-2 border-t-steel-600';

        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: idx * 0.04 }}
            className={`panel p-3.5 flex flex-col justify-between ${topBorder}`}
          >
            <div>
              <p className="mono-label" style={{ fontSize: '0.62rem' }}>
                {item.title}
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span
                  className={`text-2xl font-bold font-mono tracking-tight ${
                    isAmber ? 'text-status-amber' : 'text-text-primary'
                  }`}
                >
                  {item.value}
                </span>
                {item.unit && (
                  <span className="text-xxs text-text-muted font-mono">{item.unit}</span>
                )}
              </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-steel-700/20 flex items-center justify-between">
              <span
                className={`text-xxs font-mono ${
                  item.trendPositive ? 'text-status-green' : 'text-text-secondary'
                }`}
              >
                {item.trend}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default KpiCards;
