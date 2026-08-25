// ============================================================
// JALNETRA — Sidebar Navigation
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React from 'react';
import {
  LayoutDashboard,
  Radio,
  Search,
  FileText,
  CheckSquare,
  Shield,
  BarChart2,
  Map,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { useAppContext } from './AppContext';

// ---- Nav Item Data ------------------------------------------

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
}

interface NavSection {
  heading: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    heading: 'Operations',
    items: [
      { id: 'dashboard',       label: 'Command Centre',   icon: LayoutDashboard },
      { id: 'surveys',         label: 'Sonar Surveys',    icon: Radio },
      { id: 'detection-queue', label: 'Detection Queue',  icon: Search },
      { id: 'evidence',        label: 'Evidence Packets', icon: FileText },
    ],
  },
  {
    heading: 'Analysis',
    items: [
      { id: 'review',    label: 'Review Centre', icon: CheckSquare },
      { id: 'audit',     label: 'Audit Trail',   icon: Shield },
      { id: 'analytics', label: 'Analytics',     icon: BarChart2 },
      { id: 'map',       label: 'Priority Map',  icon: Map },
    ],
  },
  {
    heading: 'System',
    items: [
      { id: 'learning', label: 'Continual Learning', icon: RefreshCw },
      { id: 'settings', label: 'Settings',            icon: Settings },
    ],
  },
];

// ---- Eye + Sonar Logo SVG -----------------------------------

function LogoIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="flex-shrink-0"
    >
      {/* Outer sonar arc */}
      <circle cx="13" cy="13" r="11.5" stroke="#2A8FBF" strokeWidth="0.75" strokeOpacity="0.45" />
      {/* Mid sonar arc */}
      <circle cx="13" cy="13" r="7.5" stroke="#2A8FBF" strokeWidth="0.75" strokeOpacity="0.6" />
      {/* Eye outer */}
      <ellipse cx="13" cy="13" rx="5" ry="3.4" stroke="#6DC7E8" strokeWidth="1" />
      {/* Pupil */}
      <circle cx="13" cy="13" r="1.8" fill="#2A8FBF" />
      {/* Pupil highlight */}
      <circle cx="13.6" cy="12.4" r="0.5" fill="#6DC7E8" fillOpacity="0.8" />
      {/* Sweep arm hint */}
      <line x1="13" y1="13" x2="13" y2="2" stroke="#6DC7E8" strokeWidth="0.75" strokeOpacity="0.5" />
    </svg>
  );
}

// ---- Single Nav Link ----------------------------------------

interface NavLinkProps {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
}

function NavLink({ item, isActive, onClick }: NavLinkProps) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={`${isActive ? 'nav-link-active' : 'nav-link'} w-full text-left`}
    >
      <Icon size={13} className="flex-shrink-0" />
      <span>{item.label}</span>
    </button>
  );
}

// ---- Sidebar ------------------------------------------------

export default function Sidebar() {
  const { currentPage, setCurrentPage } = useAppContext();

  return (
    <aside
      className="fixed left-0 top-0 bottom-0 z-40 flex flex-col"
      style={{
        width: '220px',
        background: '#091522',
        borderRight: '1px solid rgba(26,79,114,0.3)',
      }}
    >
      {/* ── Logo ── */}
      <div
        className="flex items-center gap-2.5 px-4 py-3.5"
        style={{ borderBottom: '1px solid rgba(26,79,114,0.3)' }}
      >
        <LogoIcon />
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-widest text-text-primary uppercase">
            JALNETRA
          </span>
          <span className="font-mono text-xxs text-text-muted mt-0.5 tracking-wide">v1.0.2</span>
        </div>
      </div>

      {/* ── Nav Sections ── */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.heading}>
            <p
              className="px-3 mb-1"
              style={{
                fontSize: '9px',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#4A6580',
              }}
            >
              {section.heading}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.id}
                  item={item}
                  isActive={currentPage === item.id}
                  onClick={() => setCurrentPage(item.id)}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* ── Footer ── */}
      <div
        className="px-3 py-3"
        style={{ borderTop: '1px solid rgba(26,79,114,0.3)' }}
      >
        {/* Operational status */}
        <div className="flex items-center gap-1.5 mb-2.5">
          <span className="dot-green live-dot" />
          <span
            style={{
              fontSize: '9px',
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#2D9E6B',
            }}
          >
            OPERATIONAL
          </span>
        </div>

        {/* Reviewer info box */}
        <div
          className="rounded px-3 py-2.5 space-y-1.5"
          style={{
            background: 'rgba(15,34,53,0.7)',
            border: '1px solid rgba(26,79,114,0.25)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="mono-label">Reviewer</span>
            <span className="mono-value text-xxs">S. Murthy</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="mono-label">Model</span>
            <span className="mono-value text-xxs">JALNETRA-v1.0.2</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
