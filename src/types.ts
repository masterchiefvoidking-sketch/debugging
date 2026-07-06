/**
 * Core types for the debugging engineering machine.
 * Organizes failure investigation evidence without running tests or fixing code.
 */

export type DebugStatus =
  | 'reported'
  | 'triaged'
  | 'reproducing'
  | 'investigating'
  | 'root_cause_found'
  | 'fix_recommended'
  | 'fixed'
  | 'verified'
  | 'closed'
  | 'wont_fix';

export type FailureSeverity = 'low' | 'medium' | 'high' | 'critical' | 'blocker';

export type ReproductionStatus =
  | 'not_attempted'
  | 'unreproducible'
  | 'intermittent'
  | 'reproduced';

export type EvidenceType =
  | 'log'
  | 'screenshot'
  | 'stack_trace'
  | 'config'
  | 'output'
  | 'metric'
  | 'note'
  | 'other';

export interface Environment {
  platform?: string;
  version?: string;
  runtime?: string;
  repository?: string;
  branch?: string;
  commit?: string;
  [key: string]: string | undefined;
}

export interface DebugEvidence {
  id: string;
  type: EvidenceType;
  description: string;
  source?: string;
  content?: string;
  capturedAt: string;
  metadata?: Record<string, unknown>;
}

export interface BugReport {
  id: string;
  title: string;
  observedBehavior: string;
  expectedBehavior: string;
  environment: Environment;
  severity: FailureSeverity;
  reproductionStatus: ReproductionStatus;
  evidence: DebugEvidence[];
  reportedAt: string;
  reportedBy?: string;
}

export interface ReproductionStep {
  id: string;
  order: number;
  description: string;
  expectedResult?: string;
  actualResult?: string;
  addedAt: string;
}

export interface FailureAnalysis {
  id: string;
  summary: string;
  findings: string[];
  evidenceIds: string[];
  createdAt: string;
}

export interface RootCauseHypothesis {
  id: string;
  explanation: string;
  supportingEvidence: string[];
  confidence: number;
  risks: string[];
  nextInvestigationStep: string;
  rank?: number;
  createdAt: string;
}

export interface FixRecommendation {
  id: string;
  description: string;
  hypothesisId: string;
  priority: FailureSeverity;
  estimatedEffort?: string;
  createdAt: string;
}

export interface DebugSession {
  id: string;
  bugReportId: string;
  status: DebugStatus;
  reproductionSteps: ReproductionStep[];
  evidence: DebugEvidence[];
  analyses: FailureAnalysis[];
  hypotheses: RootCauseHypothesis[];
  fixRecommendations: FixRecommendation[];
  createdAt: string;
  updatedAt: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface CreateBugReportInput {
  title: string;
  observedBehavior: string;
  expectedBehavior: string;
  environment: Environment;
  severity: FailureSeverity;
  reproductionStatus: ReproductionStatus;
  evidence?: DebugEvidence[];
  reportedBy?: string;
}

export interface CreateDebugSessionInput {
  bugReportId: string;
  initialEvidence?: DebugEvidence[];
}

export interface AddReproductionStepInput {
  description: string;
  expectedResult?: string;
  actualResult?: string;
}

export interface AddDebugEvidenceInput {
  type: EvidenceType;
  description: string;
  source?: string;
  content?: string;
  metadata?: Record<string, unknown>;
}

export interface CreateFailureAnalysisInput {
  summary: string;
  findings: string[];
  evidenceIds?: string[];
}

export interface AddRootCauseHypothesisInput {
  explanation: string;
  supportingEvidence: string[];
  confidence: number;
  risks: string[];
  nextInvestigationStep: string;
}

export interface CreateFixRecommendationInput {
  description: string;
  hypothesisId: string;
  priority: FailureSeverity;
  estimatedEffort?: string;
}

/** Valid status transitions for a debug session lifecycle. */
export const VALID_STATUS_TRANSITIONS: Record<DebugStatus, DebugStatus[]> = {
  reported: ['triaged'],
  triaged: ['reproducing', 'wont_fix', 'closed'],
  reproducing: ['investigating', 'wont_fix'],
  investigating: ['root_cause_found', 'wont_fix'],
  root_cause_found: ['fix_recommended'],
  fix_recommended: ['fixed', 'wont_fix'],
  fixed: ['verified'],
  verified: ['closed'],
  closed: [],
  wont_fix: ['closed'],
};
