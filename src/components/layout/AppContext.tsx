// ============================================================
// JALNETRA — AppContext
// Central state management for page routing and app state
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

import React, { createContext, useContext, useState, useCallback } from 'react';

export type PageId =
  | 'dashboard'
  | 'surveys'
  | 'pipeline'
  | 'detections'
  | 'detection-queue'
  | 'evidence'
  | 'review'
  | 'audit'
  | 'analytics'
  | 'priority'
  | 'map'
  | 'learning'
  | 'viewer'
  | 'settings';

export interface AppState {
  currentPage: string;
  selectedSurveyId: string | null;
  selectedCandidateId: string | null;
  demoRunning: boolean;
  demoStep: number;
  isLoggedIn: boolean;
  reviewerName: string;
}

export interface AppContextType {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  page: string;
  setPage: (page: string) => void;
  selectedSurveyId: string | null;
  setSelectedSurveyId: (id: string | null) => void;
  selectedCandidateId: string | null;
  setSelectedCandidateId: (id: string | null) => void;
  demoRunning: boolean;
  setDemoRunning: (v: boolean) => void;
  demoStep: number;
  setDemoStep: (v: number) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (v: boolean) => void;
  reviewerName: string;
  setReviewerName: (name: string) => void;
  navigateTo: (page: string, candidateId?: string, surveyId?: string) => void;
  state: AppState;
}

export const AppContext = createContext<AppContextType | null>(null);

export function useAppContext(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return ctx;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPageRaw] = useState<string>('dashboard');
  const [selectedSurveyId, setSelectedSurveyId] = useState<string | null>('SV-2026-0892');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>('JL-00482');
  const [demoRunning, setDemoRunning] = useState<boolean>(false);
  const [demoStep, setDemoStep] = useState<number>(0);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [reviewerName, setReviewerName] = useState<string>('S. Murthy');

  // Normalise page names
  const setCurrentPage = useCallback((page: string) => {
    let normalized = page;
    if (page === 'detection-queue') normalized = 'detections';
    if (page === 'map') normalized = 'priority';
    setCurrentPageRaw(normalized);
  }, []);

  const navigateTo = useCallback((page: string, candidateId?: string, surveyId?: string) => {
    if (candidateId) setSelectedCandidateId(candidateId);
    if (surveyId) setSelectedSurveyId(surveyId);
    let normalized = page;
    if (page === 'detection-queue') normalized = 'detections';
    if (page === 'map') normalized = 'priority';
    setCurrentPageRaw(normalized);
  }, []);

  const state: AppState = {
    currentPage,
    selectedSurveyId,
    selectedCandidateId,
    demoRunning,
    demoStep,
    isLoggedIn,
    reviewerName,
  };

  const value: AppContextType = {
    currentPage,
    setCurrentPage,
    page: currentPage,
    setPage: setCurrentPage,
    selectedSurveyId,
    setSelectedSurveyId,
    selectedCandidateId,
    setSelectedCandidateId,
    demoRunning,
    setDemoRunning,
    demoStep,
    setDemoStep,
    isLoggedIn,
    setIsLoggedIn,
    reviewerName,
    setReviewerName,
    navigateTo,
    state,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export default AppContext;
