import { generateId, nowIso } from './utils.js';
import type {
  AddDebugEvidenceInput,
  CreateDebugSessionInput,
  DebugEvidence,
  DebugSession,
  DebugStatus,
} from './types.js';
import { VALID_STATUS_TRANSITIONS } from './types.js';

/**
 * Creates a new debug session linked to a bug report.
 */
export function createDebugSession(input: CreateDebugSessionInput): DebugSession {
  const timestamp = nowIso();
  const evidence: DebugEvidence[] = (input.initialEvidence ?? []).map((item) => ({
    ...item,
    id: item.id || generateId('evidence'),
    capturedAt: item.capturedAt || timestamp,
  }));

  return {
    id: generateId('session'),
    bugReportId: input.bugReportId,
    status: 'reported',
    reproductionSteps: [],
    evidence,
    analyses: [],
    hypotheses: [],
    fixRecommendations: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

/**
 * Transitions a debug session to a new status if the transition is valid.
 */
export function transitionDebugSessionStatus(
  session: DebugSession,
  newStatus: DebugStatus,
): DebugSession {
  const allowed = VALID_STATUS_TRANSITIONS[session.status];
  if (!allowed.includes(newStatus)) {
    throw new Error(
      `Invalid status transition: ${session.status} -> ${newStatus}. Allowed: ${allowed.join(', ') || 'none'}`,
    );
  }

  return {
    ...session,
    status: newStatus,
    updatedAt: nowIso(),
  };
}

/**
 * Attaches debug evidence to an existing session.
 */
export function addDebugEvidence(
  session: DebugSession,
  input: AddDebugEvidenceInput,
): DebugSession {
  const evidence: DebugEvidence = {
    id: generateId('evidence'),
    type: input.type,
    description: input.description,
    source: input.source,
    content: input.content,
    capturedAt: nowIso(),
    metadata: input.metadata,
  };

  return {
    ...session,
    evidence: [...session.evidence, evidence],
    updatedAt: nowIso(),
  };
}
