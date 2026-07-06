import { generateId, nowIso } from './utils.js';
import type { AddReproductionStepInput, DebugSession, ReproductionStep } from './types.js';

/**
 * Adds an ordered reproduction step to a debug session.
 */
export function addReproductionStep(
  session: DebugSession,
  input: AddReproductionStepInput,
): DebugSession {
  const step: ReproductionStep = {
    id: generateId('step'),
    order: session.reproductionSteps.length + 1,
    description: input.description,
    expectedResult: input.expectedResult,
    actualResult: input.actualResult,
    addedAt: nowIso(),
  };

  return {
    ...session,
    reproductionSteps: [...session.reproductionSteps, step],
    updatedAt: nowIso(),
  };
}

/**
 * Reorders reproduction steps to maintain sequential order numbers.
 */
export function reorderReproductionSteps(steps: ReproductionStep[]): ReproductionStep[] {
  return steps.map((step, index) => ({
    ...step,
    order: index + 1,
  }));
}
