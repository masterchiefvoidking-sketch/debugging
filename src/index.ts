export type {
  AddDebugEvidenceInput,
  AddReproductionStepInput,
  AddRootCauseHypothesisInput,
  BugReport,
  CreateBugReportInput,
  CreateDebugSessionInput,
  CreateFailureAnalysisInput,
  CreateFixRecommendationInput,
  DebugEvidence,
  DebugSession,
  DebugStatus,
  Environment,
  EvidenceType,
  FailureAnalysis,
  FailureSeverity,
  FixRecommendation,
  ReproductionStatus,
  ReproductionStep,
  RootCauseHypothesis,
  ValidationError,
  ValidationResult,
} from './types.js';

export { VALID_STATUS_TRANSITIONS } from './types.js';

export { createBugReport } from './bug-report.js';
export {
  addDebugEvidence,
  createDebugSession,
  transitionDebugSessionStatus,
} from './debug-session.js';
export { addReproductionStep, reorderReproductionSteps } from './reproduction.js';
export { createDebugEvidence, findEvidenceById, mergeEvidence } from './evidence.js';
export { createFailureAnalysis } from './analysis.js';
export {
  addRootCauseHypothesis,
  createFixRecommendation,
  rankHypotheses,
} from './hypothesis.js';
export {
  getAllowedTransitions,
  isValidStatusTransition,
  validateBugReport,
  validateDebugSession,
  validateRootCauseHypothesis,
} from './validate.js';
