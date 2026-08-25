// ============================================================
// JALNETRA — TypeScript Interfaces
// SIH 2026 | Team Jalnetra | SIH26057
// ============================================================

export type Priority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type ReviewStatus = 'AWAITING' | 'CONFIRMED' | 'REJECTED' | 'UNCERTAIN' | 'FIELD_VERIFICATION';
export type ObjectClass = 'KNOWN' | 'UNKNOWN' | 'ABSTAIN';
export type ProcessingStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETE' | 'FAILED';
export type SurveyStatus = 'INGESTING' | 'QC' | 'PROCESSING' | 'COMPLETE' | 'ARCHIVED';

// ---- Surveys -----------------------------------------------
export interface Survey {
  id: string;
  name: string;
  sensor: string;
  frequency: string;
  resolution: string;
  depthRange: string;
  location: string;
  coordinates: { lat: number; lon: number };
  seabedType: string;
  timestamp: string;
  operator: string;
  vessel: string;
  fileHash: string;
  fileSizeMB: number;
  totalFrames: number;
  passedQC: number;
  status: SurveyStatus;
  coverageKm2: number;
  candidateCount: number;
  modelVersion: string;
  processingVersion: string;
}

// ---- Candidates / Detections --------------------------------
export interface EngineResult {
  id: string;
  name: string;
  shortName: string;
  status: 'PASS' | 'WARN' | 'FAIL' | 'SKIP';
  confidence: number;   // 0–1
  contribution: number; // 0–1 weight in fusion
  processingMs: number;
  output: string;       // short description
}

export interface Candidate {
  id: string;
  surveyId: string;
  frameIndex: number;
  classification: string;
  objectClass: ObjectClass;
  priority: Priority;
  confidence: number;      // 0–1
  anomalyScore: number;    // 0–1
  localizationConf: number; // 0–1
  imageQuality: number;    // 0–1
  knownClassMatch: number; // 0–1
  noveltyScore: number;    // 0–1
  objectnessScore: number; // 0–1
  calibratedConf: number;  // 0–1 post-calibration
  lat: number;
  lon: number;
  depth: number;           // metres
  contactDimensions: { width: number; height: number }; // metres
  shadowLength: number;    // metres
  timestamp: string;
  status: ReviewStatus;
  engines: EngineResult[];
  priorityScore: number;   // 0–100
  reviewerName?: string;
  reviewerNote?: string;
  fieldConfirmed?: boolean;
}

// ---- Audit Trail --------------------------------------------
export interface AuditEvent {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  candidateId?: string;
  surveyId?: string;
  modelVersion: string;
  processingVersion: string;
  eventHash: string;
  category: 'INGEST' | 'PROCESSING' | 'DETECTION' | 'REVIEW' | 'SYSTEM' | 'LEARNING';
  severity: 'INFO' | 'WARN' | 'CRITICAL';
}

// ---- Analytics -----------------------------------------------
export interface DailyMetric {
  date: string;
  candidates: number;
  confirmed: number;
  rejected: number;
  uncertain: number;
  knownClass: number;
  unknownClass: number;
}

export interface ConfidenceBucket {
  range: string;
  count: number;
}

// ---- App State -----------------------------------------------
export interface AppState {
  currentPage: string;
  selectedSurveyId: string | null;
  selectedCandidateId: string | null;
  demoRunning: boolean;
  demoStep: number;
  reviewerName: string;
}

// ---- Pipeline Stage -----------------------------------------
export interface PipelineStage {
  id: number;
  name: string;
  shortName: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETE' | 'ERROR';
  durationMs: number;
  metric?: string;
  detail?: string;
}
