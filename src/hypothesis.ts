import { generateId, nowIso } from './utils.js';
import type {
  AddRootCauseHypothesisInput,
  CreateFixRecommendationInput,
  DebugSession,
  FixRecommendation,
  RootCauseHypothesis,
} from './types.js';

/**
 * Adds a root cause hypothesis to a debug session.
 * Hypotheses require supporting evidence — do not claim root cause without it.
 */
export function addRootCauseHypothesis(
  session: DebugSession,
  input: AddRootCauseHypothesisInput,
): DebugSession {
  if (input.supportingEvidence.length === 0) {
    throw new Error(
      'Root cause hypothesis requires supporting evidence. Do not claim root cause without evidence.',
    );
  }

  if (input.confidence < 0 || input.confidence > 1) {
    throw new Error('Confidence must be between 0 and 1 inclusive.');
  }

  const hypothesis: RootCauseHypothesis = {
    id: generateId('hypothesis'),
    explanation: input.explanation,
    supportingEvidence: input.supportingEvidence,
    confidence: input.confidence,
    risks: input.risks,
    nextInvestigationStep: input.nextInvestigationStep,
    createdAt: nowIso(),
  };

  return {
    ...session,
    hypotheses: [...session.hypotheses, hypothesis],
    updatedAt: nowIso(),
  };
}

/**
 * Ranks hypotheses by confidence (descending), assigning rank 1 to the highest.
 */
export function rankHypotheses(hypotheses: RootCauseHypothesis[]): RootCauseHypothesis[] {
  const sorted = [...hypotheses].sort((a, b) => b.confidence - a.confidence);
  return sorted.map((hypothesis, index) => ({
    ...hypothesis,
    rank: index + 1,
  }));
}

/**
 * Creates a fix recommendation linked to a specific hypothesis.
 */
export function createFixRecommendation(
  session: DebugSession,
  input: CreateFixRecommendationInput,
): { session: DebugSession; recommendation: FixRecommendation } {
  const hypothesis = session.hypotheses.find((item) => item.id === input.hypothesisId);
  if (!hypothesis) {
    throw new Error(`Hypothesis not found: ${input.hypothesisId}`);
  }

  const recommendation: FixRecommendation = {
    id: generateId('fix'),
    description: input.description,
    hypothesisId: input.hypothesisId,
    priority: input.priority,
    estimatedEffort: input.estimatedEffort,
    createdAt: nowIso(),
  };

  return {
    session: {
      ...session,
      fixRecommendations: [...session.fixRecommendations, recommendation],
      updatedAt: nowIso(),
    },
    recommendation,
  };
}
