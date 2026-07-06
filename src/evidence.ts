import { generateId, nowIso } from './utils.js';
import type { AddDebugEvidenceInput, DebugEvidence } from './types.js';

/**
 * Creates a standalone debug evidence record.
 */
export function createDebugEvidence(input: AddDebugEvidenceInput): DebugEvidence {
  return {
    id: generateId('evidence'),
    type: input.type,
    description: input.description,
    source: input.source,
    content: input.content,
    capturedAt: nowIso(),
    metadata: input.metadata,
  };
}

/**
 * Finds evidence by ID within a collection.
 */
export function findEvidenceById(
  evidence: DebugEvidence[],
  id: string,
): DebugEvidence | undefined {
  return evidence.find((item) => item.id === id);
}

/**
 * Merges evidence collections, deduplicating by ID.
 */
export function mergeEvidence(
  existing: DebugEvidence[],
  incoming: DebugEvidence[],
): DebugEvidence[] {
  const byId = new Map(existing.map((item) => [item.id, item]));
  for (const item of incoming) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values());
}
