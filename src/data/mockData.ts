// ============================================================
// JALNETRA — Deterministic Mock Data
// All values are technically realistic simulations
// SIH 2026 | Problem Statement SIH26057
// ============================================================

import type {
  Survey, Candidate, AuditEvent, DailyMetric,
  ConfidenceBucket, EngineResult, PipelineStage
} from '../types';

// ---- ENGINE TEMPLATES ---------------------------------------
const makeEngines = (seed: number): EngineResult[] => {
  const s = (n: number) => Math.min(1, Math.max(0, (Math.sin(seed * n + n) * 0.5 + 0.5)));
  return [
    { id:'E0', name:'Ingest & Admissibility',    shortName:'Ingest',      status:'PASS', confidence:s(1),  contribution:0.03, processingMs:12,  output:'File integrity verified, metadata complete' },
    { id:'E1', name:'Geometry & Localisation',   shortName:'Geometry',    status:'PASS', confidence:s(2),  contribution:0.08, processingMs:84,  output:'Slant-range corrected, geo-referenced' },
    { id:'E2', name:'Radiometric Representation',shortName:'Radiometric', status:'PASS', confidence:s(3),  contribution:0.07, processingMs:67,  output:'Gain correction applied, AGC normalised' },
    { id:'E3', name:'Seabed Context',             shortName:'Seabed Ctx', status:'PASS', confidence:s(4),  contribution:0.06, processingMs:55,  output:'Sediment class: mixed sand/silt' },
    { id:'E4', name:'Physics-based Proposal',    shortName:'Physics',     status:'PASS', confidence:s(5),  contribution:0.09, processingMs:102, output:`${Math.round(s(5)*14+4)} candidate regions proposed` },
    { id:'E5', name:'Learned Objectness',        shortName:'Objectness',  status:'PASS', confidence:s(6),  contribution:0.10, processingMs:145, output:'CNN objectness map generated' },
    { id:'E6', name:'Artifact / Confuser Filter',shortName:'Artifact',    status:'PASS', confidence:s(7),  contribution:0.07, processingMs:78,  output:`${Math.round(s(7)*8+2)} nadir/side-lobe artefacts masked` },
    { id:'E7', name:'Known-Class Specialist',    shortName:'Known-Class', status:'PASS', confidence:s(8),  contribution:0.13, processingMs:188, output:'Class library match evaluated' },
    { id:'E8', name:'Novelty / OOD Detection',   shortName:'OOD',         status:'PASS', confidence:s(9),  contribution:0.11, processingMs:134, output:'Mahalanobis distance computed' },
    { id:'E9', name:'Multi-view Fusion',         shortName:'Fusion',      status:'PASS', confidence:s(10), contribution:0.09, processingMs:112, output:'Port/starboard tracks fused' },
    { id:'E10',name:'Calibration & Abstention',  shortName:'Calibration', status:'PASS', confidence:s(11), contribution:0.06, processingMs:43,  output:'Platt scaling applied' },
    { id:'E11',name:'Retrieval / Prior Evidence',shortName:'Retrieval',   status:'PASS', confidence:s(12), contribution:0.05, processingMs:89,  output:`${Math.round(s(12)*5+1)} historical analogues retrieved` },
    { id:'E12',name:'Policy-Priority Ranking',   shortName:'Priority',    status:'PASS', confidence:s(13), contribution:0.04, processingMs:28,  output:'Priority score computed' },
    { id:'E13',name:'Human Feedback Integration',shortName:'HF-Loop',     status:'PASS', confidence:s(14), contribution:0.02, processingMs:8,   output:'Reviewer labels applied to fusion weights' },
    { id:'E14',name:'Continual Learning',        shortName:'CL-Engine',   status:'PASS', confidence:s(15), contribution:0.00, processingMs:0,   output:'Pending field verification batch' },
  ];
};

// ---- SURVEYS ------------------------------------------------
export const SURVEYS: Survey[] = [
  {
    id: 'SV-2026-0892',
    name: 'Bay of Bengal Sector-7 Survey',
    sensor: 'EdgeTech 4125 CHIRP SSS',
    frequency: '900 kHz / 1800 kHz',
    resolution: '4 cm/pixel (nearfield)',
    depthRange: '18–52 m',
    location: 'Bay of Bengal — Sector 7, Tamil Nadu EEZ',
    coordinates: { lat: 12.84, lon: 80.23 },
    seabedType: 'Mixed sand-silt, low rugosity',
    timestamp: '2026-08-24T06:14:33Z',
    operator: 'R. Krishnan',
    vessel: 'Survey Vessel Sandhayak',
    fileHash: 'sha256:3f4a8c2e1b9d7f6a5c3e8b2d4f7a9c1e',
    fileSizeMB: 2847.4,
    totalFrames: 18420,
    passedQC: 17614,
    status: 'COMPLETE',
    coverageKm2: 148.2,
    candidateCount: 53,
    modelVersion: 'JALNETRA-v1.0.2',
    processingVersion: 'JP-2.3.1',
  },
  {
    id: 'SV-2026-0887',
    name: 'Lakshadweep Channel Deep Survey',
    sensor: 'Kongsberg M3 Multibeam + SSS',
    frequency: '200 kHz',
    resolution: '8 cm/pixel',
    depthRange: '120–310 m',
    location: 'Lakshadweep Channel — Block LC-4',
    coordinates: { lat: 10.12, lon: 73.48 },
    seabedType: 'Hard rock, high rugosity',
    timestamp: '2026-08-21T04:22:10Z',
    operator: 'Dr. S. Meenakshisundaram',
    vessel: 'DSV Matsya Disha',
    fileHash: 'sha256:7b1d3e9f4a2c8b6d5e3f1a9c7b4e2d8f',
    fileSizeMB: 1421.8,
    totalFrames: 9840,
    passedQC: 9612,
    status: 'COMPLETE',
    coverageKm2: 89.4,
    candidateCount: 28,
    modelVersion: 'JALNETRA-v1.0.2',
    processingVersion: 'JP-2.3.1',
  },
  {
    id: 'SV-2026-0901',
    name: 'Gulf of Mannar Survey — Phase 2',
    sensor: 'Klein 3500 Digital SSS',
    frequency: '500 kHz',
    resolution: '5 cm/pixel',
    depthRange: '8–30 m',
    location: 'Gulf of Mannar Biosphere Reserve — Zone 3',
    coordinates: { lat: 9.15, lon: 79.14 },
    seabedType: 'Coral rubble, seagrass patches',
    timestamp: '2026-08-25T02:08:55Z',
    operator: 'Ms. P. Rajalakshmi',
    vessel: 'MFV Samudra Prabha',
    fileHash: 'sha256:pending',
    fileSizeMB: 0,
    totalFrames: 0,
    passedQC: 0,
    status: 'INGESTING',
    coverageKm2: 0,
    candidateCount: 0,
    modelVersion: 'JALNETRA-v1.0.2',
    processingVersion: 'JP-2.3.1',
  },
];

// ---- CANDIDATE DATA -----------------------------------------
const CLASS_KNOWN = [
  'Derelict Fishing Net',
  'Metal Debris — Structural',
  'Abandoned Fishing Trap',
  'Submerged Container (partial)',
  'HDPE Pipe Section',
  'Vessel Hull Fragment',
  'Anchor Chain Assembly',
  'Trawl Door',
];
const CLASS_UNKNOWN = [
  'Unknown Acoustic Structure',
  'Novel Seabed Object',
  'Unclassified Contact',
  'Possible Natural Formation',
];

const makePriority = (conf: number, anomaly: number) => {
  const score = conf * 0.6 + anomaly * 0.4;
  if (score > 0.82) return 'CRITICAL' as const;
  if (score > 0.65) return 'HIGH' as const;
  if (score > 0.45) return 'MEDIUM' as const;
  return 'LOW' as const;
};

const lats = [12.84, 12.86, 12.82, 12.88, 12.79, 12.91, 12.77, 12.93, 12.80, 12.87];
const lons = [80.23, 80.25, 80.21, 80.19, 80.27, 80.22, 80.28, 80.20, 80.26, 80.24];

export const CANDIDATES: Candidate[] = Array.from({ length: 53 }, (_, i) => {
  const seed = i + 7;
  const sf = (n: number) => Math.min(0.99, Math.max(0.30, (Math.sin(seed * 13 + n) * 0.5 + 0.5)));
  const conf = sf(1);
  const anomaly = sf(3);
  const isUnknown = i % 7 === 0 || i % 11 === 0;
  const isAbstain = i % 17 === 0;
  const objClass = isAbstain ? 'ABSTAIN' : isUnknown ? 'UNKNOWN' : 'KNOWN';
  const cls = isAbstain
    ? '⚠ ABSTAIN — insufficient evidence'
    : isUnknown
    ? CLASS_UNKNOWN[i % CLASS_UNKNOWN.length]
    : CLASS_KNOWN[i % CLASS_KNOWN.length];
  const reviewStatuses: Array<'AWAITING'|'CONFIRMED'|'REJECTED'|'UNCERTAIN'|'FIELD_VERIFICATION'> =
    ['AWAITING','AWAITING','AWAITING','CONFIRMED','CONFIRMED','REJECTED','UNCERTAIN','FIELD_VERIFICATION'];
  return {
    id: `JL-${String(482 + i).padStart(5,'0')}`,
    surveyId: 'SV-2026-0892',
    frameIndex: 840 + i * 34,
    classification: cls,
    objectClass: objClass as 'KNOWN'|'UNKNOWN'|'ABSTAIN',
    priority: makePriority(conf, anomaly),
    confidence: conf,
    anomalyScore: anomaly,
    localizationConf: sf(2),
    imageQuality: sf(4),
    knownClassMatch: isUnknown ? sf(5) * 0.4 : sf(5),
    noveltyScore: isUnknown ? sf(6) : sf(6) * 0.3,
    objectnessScore: sf(7),
    calibratedConf: Math.max(0, conf - 0.04 + (Math.sin(seed) * 0.02)),
    lat: lats[i % lats.length] + (Math.sin(seed * 17) * 0.012),
    lon: lons[i % lons.length] + (Math.cos(seed * 19) * 0.012),
    depth: 18 + Math.abs(Math.sin(seed * 5)) * 34,
    contactDimensions: {
      width: 1.2 + Math.abs(Math.sin(seed * 3)) * 4.8,
      height: 0.6 + Math.abs(Math.cos(seed * 7)) * 3.4,
    },
    shadowLength: 2.1 + Math.abs(Math.sin(seed * 11)) * 8.4,
    timestamp: `2026-08-24T${String(6 + Math.floor(i/6)).padStart(2,'0')}:${String((i*7)%60).padStart(2,'0')}:${String((i*13)%60).padStart(2,'0')}Z`,
    status: reviewStatuses[i % reviewStatuses.length],
    engines: makeEngines(seed),
    priorityScore: Math.round(conf * 60 + anomaly * 30 + sf(8) * 10),
    reviewerName: i % 8 < 3 ? undefined : ['S. Murthy', 'A. Nair', 'R. Pillai'][i % 3],
    reviewerNote: i % 8 < 3 ? undefined : 'Reviewed and verified against sonar imagery.',
    fieldConfirmed: i % 8 === 7,
  };
});

// ---- AUDIT EVENTS -------------------------------------------
const hashFrag = (i: number) => `sha256:${(0x3f4a8c2e + i * 0x1b9d7f6a).toString(16).padStart(16,'0')}...`;

export const AUDIT_EVENTS: AuditEvent[] = [
  { id:'AE-001', timestamp:'2026-08-24T06:14:33Z', user:'System / AutoIngest',      action:'Survey SV-2026-0892 ingested',                      surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(1),  category:'INGEST',     severity:'INFO' },
  { id:'AE-002', timestamp:'2026-08-24T06:14:45Z', user:'System / QC Module',       action:'File integrity verified (SHA-256 match)',             surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(2),  category:'INGEST',     severity:'INFO' },
  { id:'AE-003', timestamp:'2026-08-24T06:15:02Z', user:'System / QC Module',       action:'17,614 / 18,420 frames passed quality control',       surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(3),  category:'PROCESSING', severity:'INFO' },
  { id:'AE-004', timestamp:'2026-08-24T06:17:41Z', user:'System / E1 Engine',       action:'Geometry correction complete — slant-range applied',   surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(4),  category:'PROCESSING', severity:'INFO' },
  { id:'AE-005', timestamp:'2026-08-24T06:19:14Z', user:'System / E2 Engine',       action:'Radiometric correction applied — AGC normalised',      surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(5),  category:'PROCESSING', severity:'INFO' },
  { id:'AE-006', timestamp:'2026-08-24T06:22:33Z', user:'System / E4-E6 Engines',   action:'327 candidate regions proposed and filtered',          surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(6),  category:'DETECTION',  severity:'INFO' },
  { id:'AE-007', timestamp:'2026-08-24T06:24:18Z', user:'System / E7 Engine',       action:'42 contacts matched known-class library',              surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(7),  category:'DETECTION',  severity:'INFO' },
  { id:'AE-008', timestamp:'2026-08-24T06:24:52Z', user:'System / E8 Engine',       action:'11 contacts flagged as novel/OOD — ABSTAIN triggered', surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(8),  category:'DETECTION',  severity:'WARN' },
  { id:'AE-009', timestamp:'2026-08-24T06:25:07Z', user:'System / E10 Engine',      action:'Confidence calibration complete — 53 evidence packets', surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(9),  category:'DETECTION',  severity:'INFO' },
  { id:'AE-010', timestamp:'2026-08-24T06:25:19Z', user:'System / E12 Engine',      action:'Priority ranking assigned — 8 CRITICAL, 29 HIGH',      surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(10), category:'DETECTION',  severity:'INFO' },
  { id:'AE-011', timestamp:'2026-08-24T07:02:14Z', user:'S. Murthy',              action:'Reviewer opened evidence packet JL-00482',             candidateId:'JL-00482',  surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(11), category:'REVIEW', severity:'INFO' },
  { id:'AE-012', timestamp:'2026-08-24T07:05:48Z', user:'S. Murthy',              action:'Contact JL-00482 CONFIRMED — Derelict Fishing Net',    candidateId:'JL-00482',  surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(12), category:'REVIEW', severity:'INFO' },
  { id:'AE-013', timestamp:'2026-08-24T07:18:30Z', user:'A. Nair',               action:'Contact JL-00489 REJECTED — assessed as natural formation', candidateId:'JL-00489', surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(13), category:'REVIEW', severity:'INFO' },
  { id:'AE-014', timestamp:'2026-08-24T08:14:02Z', user:'R. Pillai',             action:'Contact JL-00496 — Field Verification requested',      candidateId:'JL-00496',  surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(14), category:'REVIEW', severity:'WARN' },
  { id:'AE-015', timestamp:'2026-08-24T09:30:00Z', user:'System / CL Engine',       action:'Verified labels batch submitted to governed dataset',    surveyId:'SV-2026-0892', modelVersion:'JALNETRA-v1.0.2', processingVersion:'JP-2.3.1', eventHash:hashFrag(15), category:'LEARNING',   severity:'INFO' },
];

// ---- ANALYTICS DATA -----------------------------------------
export const DAILY_METRICS: DailyMetric[] = [
  { date:'Aug 18', candidates:34, confirmed:19, rejected:8,  uncertain:4,  knownClass:27, unknownClass:7 },
  { date:'Aug 19', candidates:41, confirmed:24, rejected:10, uncertain:5,  knownClass:33, unknownClass:8 },
  { date:'Aug 20', candidates:28, confirmed:15, rejected:9,  uncertain:2,  knownClass:22, unknownClass:6 },
  { date:'Aug 21', candidates:56, confirmed:31, rejected:14, uncertain:8,  knownClass:43, unknownClass:13 },
  { date:'Aug 22', candidates:38, confirmed:22, rejected:10, uncertain:4,  knownClass:30, unknownClass:8 },
  { date:'Aug 23', candidates:47, confirmed:28, rejected:11, uncertain:6,  knownClass:38, unknownClass:9 },
  { date:'Aug 24', candidates:53, confirmed:31, rejected:13, uncertain:7,  knownClass:42, unknownClass:11 },
];

export const CONFIDENCE_BUCKETS: ConfidenceBucket[] = [
  { range:'90–100%', count:14 },
  { range:'80–90%',  count:18 },
  { range:'70–80%',  count:11 },
  { range:'60–70%',  count:6  },
  { range:'50–60%',  count:3  },
  { range:'<50%',    count:1  },
];

// ---- PIPELINE STAGES ----------------------------------------
export const PIPELINE_STAGES: PipelineStage[] = [
  { id:1,  name:'Acquisition & Ingest',         shortName:'Ingest',      status:'PENDING', durationMs:600,  metric:'18,420 frames',     detail:'File hash verified, metadata parsed' },
  { id:2,  name:'Integrity / QC Check',         shortName:'QC',          status:'PENDING', durationMs:500,  metric:'17,614 passed',      detail:'806 frames rejected — poor signal-to-noise' },
  { id:3,  name:'Geometry Correction',          shortName:'Geometry',    status:'PENDING', durationMs:700,  metric:'Slant-range ±0.8m',  detail:'Beam angle correction applied, nadir masked' },
  { id:4,  name:'Radiometric Correction',       shortName:'Radiometric', status:'PENDING', durationMs:600,  metric:'AGC normalised',      detail:'Time-varying gain applied, shadows enhanced' },
  { id:5,  name:'Artifact / Nadir Masking',     shortName:'Masking',     status:'PENDING', durationMs:400,  metric:'23 artefacts removed',detail:'Nadir gap and side-lobe suppressed' },
  { id:6,  name:'Candidate Generation',         shortName:'Proposals',   status:'PENDING', durationMs:700,  metric:'327 ROIs',           detail:'Physics + CNN proposals merged' },
  { id:7,  name:'Known-Class Detection',        shortName:'Known',       status:'PENDING', durationMs:800,  metric:'42 contacts',        detail:'8-class library — top match: fishing net 91%' },
  { id:8,  name:'Unknown / Anomaly Detection',  shortName:'Anomaly',     status:'PENDING', durationMs:700,  metric:'11 OOD contacts',    detail:'Mahalanobis + autoencoder reconstruction' },
  { id:9,  name:'Calibration & Evidence Fusion',shortName:'Fusion',      status:'PENDING', durationMs:600,  metric:'53 evidence packets',detail:'Platt scaling — abstention threshold 0.40' },
  { id:10, name:'Priority Ranking',             shortName:'Priority',    status:'PENDING', durationMs:300,  metric:'8 CRITICAL, 29 HIGH',detail:'Policy-weighted risk score computed' },
  { id:11, name:'Human Review Queue',           shortName:'Review',      status:'PENDING', durationMs:200,  metric:'53 packets queued',  detail:'Evidence packets delivered to review interface' },
  { id:12, name:'Audit & Learning Loop',        shortName:'Audit',       status:'PENDING', durationMs:200,  metric:'Immutable log written',detail:'SHA-256 event chain appended' },
];

// ---- KPI SUMMARY --------------------------------------------
export const KPI = {
  surveysProcessed: 128,
  sonarCoverageKm2: 842,
  candidatesDetected: 1247,
  highPriority: 37,
  awaitingReview: 84,
  confirmedDebris: 643,
  reviewerAccuracy: 0.89,
  avgProcessingMin: 11.4,
  modelVersion: 'JALNETRA-v1.0.2',
};
