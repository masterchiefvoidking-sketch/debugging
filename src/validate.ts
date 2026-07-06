import type {
  BugReport,
  DebugSession,
  DebugStatus,
  FailureSeverity,
  ReproductionStatus,
  RootCauseHypothesis,
  ValidationError,
  ValidationResult,
} from './types.js';
import { VALID_STATUS_TRANSITIONS } from './types.js';

const SEVERITIES: FailureSeverity[] = ['low', 'medium', 'high', 'critical', 'blocker'];
const REPRODUCTION_STATUSES: ReproductionStatus[] = [
  'not_attempted',
  'unreproducible',
  'intermittent',
  'reproduced',
];
const DEBUG_STATUSES: DebugStatus[] = [
  'reported',
  'triaged',
  'reproducing',
  'investigating',
  'root_cause_found',
  'fix_recommended',
  'fixed',
  'verified',
  'closed',
  'wont_fix',
];

function error(field: string, message: string): ValidationError {
  return { field, message };
}

function result(errors: ValidationError[]): ValidationResult {
  return { valid: errors.length === 0, errors };
}

/**
 * Validates that a bug report includes all required debugging fields.
 */
export function validateBugReport(report: BugReport): ValidationResult {
  const errors: ValidationError[] = [];

  if (!report.title?.trim()) {
    errors.push(error('title', 'Title is required'));
  }
  if (!report.observedBehavior?.trim()) {
    errors.push(error('observedBehavior', 'Observed behavior is required'));
  }
  if (!report.expectedBehavior?.trim()) {
    errors.push(error('expectedBehavior', 'Expected behavior is required'));
  }
  if (!report.environment || Object.keys(report.environment).length === 0) {
    errors.push(error('environment', 'Environment context is required'));
  }
  if (!SEVERITIES.includes(report.severity)) {
    errors.push(error('severity', `Severity must be one of: ${SEVERITIES.join(', ')}`));
  }
  if (!REPRODUCTION_STATUSES.includes(report.reproductionStatus)) {
    errors.push(
      error(
        'reproductionStatus',
        `Reproduction status must be one of: ${REPRODUCTION_STATUSES.join(', ')}`,
      ),
    );
  }
  if (!report.evidence || report.evidence.length === 0) {
    errors.push(error('evidence', 'At least one piece of evidence is required'));
  }

  for (const item of report.evidence ?? []) {
    if (!item.description?.trim()) {
      errors.push(error(`evidence.${item.id}`, 'Evidence description is required'));
    }
  }

  return result(errors);
}

/**
 * Validates a root cause hypothesis has all required fields.
 */
export function validateRootCauseHypothesis(hypothesis: RootCauseHypothesis): ValidationResult {
  const errors: ValidationError[] = [];

  if (!hypothesis.explanation?.trim()) {
    errors.push(error('explanation', 'Explanation is required'));
  }
  if (!hypothesis.supportingEvidence || hypothesis.supportingEvidence.length === 0) {
    errors.push(
      error(
        'supportingEvidence',
        'Supporting evidence is required. Do not claim root cause without evidence.',
      ),
    );
  }
  if (hypothesis.confidence < 0 || hypothesis.confidence > 1) {
    errors.push(error('confidence', 'Confidence must be between 0 and 1'));
  }
  if (!hypothesis.risks || hypothesis.risks.length === 0) {
    errors.push(error('risks', 'At least one risk must be documented'));
  }
  if (!hypothesis.nextInvestigationStep?.trim()) {
    errors.push(error('nextInvestigationStep', 'Next investigation step is required'));
  }

  return result(errors);
}

/**
 * Validates a debug session and its lifecycle consistency.
 */
export function validateDebugSession(session: DebugSession): ValidationResult {
  const errors: ValidationError[] = [];

  if (!session.bugReportId?.trim()) {
    errors.push(error('bugReportId', 'Bug report ID is required'));
  }
  if (!DEBUG_STATUSES.includes(session.status)) {
    errors.push(error('status', `Status must be one of: ${DEBUG_STATUSES.join(', ')}`));
  }

  if (session.status === 'root_cause_found' && session.hypotheses.length === 0) {
    errors.push(
      error(
        'hypotheses',
        'Cannot mark root_cause_found without at least one root cause hypothesis',
      ),
    );
  }

  if (session.status === 'fix_recommended' && session.fixRecommendations.length === 0) {
    errors.push(
      error(
        'fixRecommendations',
        'Cannot mark fix_recommended without at least one fix recommendation',
      ),
    );
  }

  if (
    ['reproducing', 'investigating', 'root_cause_found', 'fix_recommended'].includes(
      session.status,
    ) &&
    session.reproductionSteps.length === 0
  ) {
    errors.push(
      error(
        'reproductionSteps',
        `Status "${session.status}" requires at least one reproduction step`,
      ),
    );
  }

  for (const hypothesis of session.hypotheses) {
    const hypothesisResult = validateRootCauseHypothesis(hypothesis);
    for (const item of hypothesisResult.errors) {
      errors.push(error(`hypotheses.${hypothesis.id}.${item.field}`, item.message));
    }
  }

  for (const recommendation of session.fixRecommendations) {
    const linked = session.hypotheses.some((h) => h.id === recommendation.hypothesisId);
    if (!linked) {
      errors.push(
        error(
          `fixRecommendations.${recommendation.id}`,
          `Fix recommendation references unknown hypothesis: ${recommendation.hypothesisId}`,
        ),
      );
    }
  }

  return result(errors);
}

/**
 * Checks whether a status transition is valid.
 */
export function isValidStatusTransition(from: DebugStatus, to: DebugStatus): boolean {
  return VALID_STATUS_TRANSITIONS[from].includes(to);
}

/**
 * Returns allowed next statuses from the current status.
 */
export function getAllowedTransitions(status: DebugStatus): DebugStatus[] {
  return [...VALID_STATUS_TRANSITIONS[status]];
}
