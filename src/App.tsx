// ============================================================
// JALNETRA — Main Application Component
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { useContext } from 'react';
import { AppProvider, AppContext } from './components/layout/AppContext';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Detections from './pages/Detections';
import Evidence from './pages/Evidence';
import ReviewCentre from './pages/ReviewCentre';
import AuditTrail from './pages/AuditTrail';
import Surveys from './pages/Surveys';
import Pipeline from './pages/Pipeline';
import Analytics from './pages/Analytics';
import PriorityMap from './pages/PriorityMap';
import ContinualLearning from './pages/ContinualLearning';
import SonarViewer from './pages/SonarViewer';
import Settings from './pages/Settings';

function AppContent() {
  const ctx = useContext(AppContext);
  if (!ctx) return null;

  const { currentPage, isLoggedIn, setCurrentPage, setDemoRunning, setSelectedCandidateId } = ctx;

  if (!isLoggedIn) {
    return <Landing />;
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard
            setCurrentPage={setCurrentPage}
            setDemoRunning={setDemoRunning}
            onOpenEvidence={(id: string) => {
              setSelectedCandidateId(id);
              setCurrentPage('evidence');
            }}
          />
        );
      case 'surveys':
        return <Surveys />;
      case 'pipeline':
        return <Pipeline />;
      case 'detections':
      case 'detection-queue':
        return <Detections />;
      case 'evidence':
        return <Evidence />;
      case 'review':
        return <ReviewCentre />;
      case 'audit':
        return <AuditTrail />;
      case 'analytics':
        return <Analytics />;
      case 'priority':
      case 'map':
        return <PriorityMap />;
      case 'learning':
        return <ContinualLearning />;
      case 'viewer':
        return <SonarViewer />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <Dashboard
            setCurrentPage={setCurrentPage}
            setDemoRunning={setDemoRunning}
            onOpenEvidence={(id: string) => {
              setSelectedCandidateId(id);
              setCurrentPage('evidence');
            }}
          />
        );
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-navy-950 text-text-primary">
      {/* Fixed Left Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div
        className="flex-1 flex flex-col min-w-0 overflow-hidden"
        style={{ marginLeft: '220px' }}
      >
        {/* Fixed Top Header */}
        <Header />

        {/* Scrollable Page Body */}
        <main
          className="flex-1 overflow-y-auto"
          style={{ marginTop: '48px' }}
        >
          {renderCurrentPage()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
