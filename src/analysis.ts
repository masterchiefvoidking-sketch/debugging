import { generateId, nowIso } from './utils.js';
import type {
  CreateFailureAnalysisInput,
  DebugSession,
  FailureAnalysis,
} from './types.js';

/**
 * Creates a failure analysis summarizing investigation findings.
 */
export function createFailureAnalysis(
  session: DebugSession,
  input: CreateFailureAnalysisInput,
): { session: DebugSession; analysis: FailureAnalysis } {
  const evidenceIds = input.evidenceIds ?? [];
  const unknownIds = evidenceIds.filter(
    (id) => !session.evidence.some((item) => item.id === id),
  );

  if (unknownIds.length > 0) {
    throw new Error(
      `Analysis references unknown evidence IDs: ${unknownIds.join(', ')}`,
    );
  }

  const analysis: FailureAnalysis = {
    id: generateId('analysis'),
    summary: input.summary,
    findings: input.findings,
    evidenceIds,
    createdAt: nowIso(),
  };

  return {
    session: {
      ...session,
      analyses: [...session.analyses, analysis],
      updatedAt: nowIso(),
    },
    analysis,
  };
}
