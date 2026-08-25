// ============================================================
// JALNETRA — Landing / Login Page
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useState } from 'react';
import { useAppContext } from '../components/layout/AppContext';

// ---- Sonar Ring CSS Animation (injected once) ---------------

const SONAR_STYLE = `
@keyframes sonarExpand {
  0%   { transform: scale(0.3); opacity: 0.5; }
  100% { transform: scale(1.0); opacity: 0;   }
}
.sonar-ring-1 { animation: sonarExpand 3.6s ease-out infinite; }
.sonar-ring-2 { animation: sonarExpand 3.6s ease-out infinite 1.2s; }
.sonar-ring-3 { animation: sonarExpand 3.6s ease-out infinite 2.4s; }
`;

function SonarRings() {
  return (
    <>
      <style>{SONAR_STYLE}</style>
      <div className="relative flex items-center justify-center" style={{ width: 160, height: 160 }}>
        {/* Rings — absolute centred */}
        <svg
          className="absolute inset-0"
          width="160"
          height="160"
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow: 'visible' }}
        >
          <circle
            className="sonar-ring-1"
            cx="80" cy="80" r="68"
            stroke="#2A8FBF"
            strokeWidth="1"
            style={{ transformOrigin: '80px 80px' }}
          />
          <circle
            className="sonar-ring-2"
            cx="80" cy="80" r="68"
            stroke="#2A8FBF"
            strokeWidth="1"
            style={{ transformOrigin: '80px 80px' }}
          />
          <circle
            className="sonar-ring-3"
            cx="80" cy="80" r="68"
            stroke="#2A8FBF"
            strokeWidth="1"
            style={{ transformOrigin: '80px 80px' }}
          />
          {/* Static inner guide circles */}
          <circle cx="80" cy="80" r="36" stroke="#1A4F72" strokeWidth="0.75" strokeOpacity="0.4" />
          <circle cx="80" cy="80" r="60" stroke="#1A4F72" strokeWidth="0.5"  strokeOpacity="0.25" />
          {/* Crosshairs */}
          <line x1="80" y1="20" x2="80" y2="140" stroke="#1A4F72" strokeWidth="0.5" strokeOpacity="0.3" />
          <line x1="20" y1="80" x2="140" y2="80" stroke="#1A4F72" strokeWidth="0.5" strokeOpacity="0.3" />
          {/* Centre dot */}
          <circle cx="80" cy="80" r="3" fill="#2A8FBF" fillOpacity="0.8" />
        </svg>
        {/* Eye icon overlay */}
        <svg
          width="38"
          height="38"
          viewBox="0 0 38 38"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10"
        >
          <ellipse cx="19" cy="19" rx="16" ry="10" stroke="#6DC7E8" strokeWidth="1.5" />
          <circle cx="19" cy="19" r="6" fill="#132B45" stroke="#2A8FBF" strokeWidth="1.5" />
          <circle cx="19" cy="19" r="3" fill="#2A8FBF" />
          <circle cx="21" cy="17" r="1.2" fill="#6DC7E8" fillOpacity="0.9" />
        </svg>
      </div>
    </>
  );
}

// ---- Access Level Options -----------------------------------

type AccessLevel = 'reviewer' | 'administrator' | 'observer';

// ---- Landing Page -------------------------------------------

export default function Landing() {
  const { setIsLoggedIn, setCurrentPage } = useAppContext();

  const [username] = useState('jalnetra.admin');
  const [password] = useState('••••••••');
  const [accessLevel, setAccessLevel] = useState<AccessLevel>('reviewer');
  const [authenticating, setAuthenticating] = useState(false);

  function handleAuthenticate() {
    setAuthenticating(true);
    // Brief artificial delay to feel authoritative
    setTimeout(() => {
      setIsLoggedIn(true);
      setCurrentPage('dashboard');
    }, 800);
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center sonar-grid-bg"
      style={{ background: '#060F1A', position: 'relative', overflow: 'hidden' }}
    >
      {/* Subtle vignette overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 40%, rgba(6,15,26,0.85) 100%)',
        }}
      />

      {/* ── Above-card hero area ── */}
      <div className="relative z-10 flex flex-col items-center mb-8 select-none">
        <SonarRings />

        <h1
          className="mt-5 text-3xl font-bold tracking-widest uppercase text-text-primary"
          style={{ letterSpacing: '0.2em' }}
        >
          JALNETRA
        </h1>

        <p
          className="mt-1 text-xs text-steel-300 tracking-wide"
          style={{ letterSpacing: '0.06em' }}
        >
          AI-Powered Underwater Marine Intelligence
        </p>
      </div>

      {/* ── Login Card ── */}
      <div
        className="relative z-10 panel"
        style={{ width: '440px', padding: '0' }}
      >
        {/* Card header */}
        <div className="panel-header">
          <div className="flex items-center gap-2">
            <span className="panel-title">JALNETRA Command Centre</span>
          </div>
          <span className="badge-ok">Secure Access</span>
        </div>

        {/* Card body */}
        <div className="px-6 py-5 space-y-4">
          {/* Username */}
          <div>
            <label className="field-label">Username</label>
            <input
              type="text"
              className="field-input"
              defaultValue={username}
              readOnly
              autoComplete="username"
            />
          </div>

          {/* Password */}
          <div>
            <label className="field-label">Password</label>
            <input
              type="password"
              className="field-input"
              defaultValue={password}
              readOnly
              autoComplete="current-password"
            />
          </div>

          {/* Access Level */}
          <div>
            <label className="field-label">Access Level</label>
            <select
              className="field-select"
              value={accessLevel}
              onChange={(e) => setAccessLevel(e.target.value as AccessLevel)}
            >
              <option value="reviewer">Reviewer</option>
              <option value="administrator">Administrator</option>
              <option value="observer">Observer</option>
            </select>
          </div>

          {/* Authenticate button */}
          <button
            className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
            style={{ paddingTop: '9px', paddingBottom: '9px', fontSize: '12px' }}
            onClick={handleAuthenticate}
            disabled={authenticating}
          >
            {authenticating ? (
              <>
                <span
                  className="inline-block rounded-full border-2 border-white/20 border-t-white"
                  style={{
                    width: '12px',
                    height: '12px',
                    animation: 'spin 0.6s linear infinite',
                  }}
                />
                Authenticating…
              </>
            ) : (
              'Authenticate'
            )}
          </button>
        </div>
      </div>

      {/* ── Bottom strip ── */}
      <div
        className="relative z-10 mt-8 text-center"
        style={{
          fontSize: '9px',
          letterSpacing: '0.1em',
          color: '#4A6580',
          fontFamily: 'JetBrains Mono, monospace',
        }}
      >
        Smart India Hackathon 2026 &nbsp;|&nbsp; Team Jalnetra &nbsp;|&nbsp; SIH26057
      </div>

      {/* Spinner keyframe */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
