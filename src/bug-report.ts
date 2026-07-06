import { generateId, nowIso } from './utils.js';
import type { AddDebugEvidenceInput, BugReport, CreateBugReportInput, DebugEvidence } from './types.js';

function createEvidenceFromInput(input: AddDebugEvidenceInput): DebugEvidence {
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
 * Creates a structured bug report capturing observed vs expected behavior,
 * environment context, severity, reproduction status, and initial evidence.
 */
export function createBugReport(input: CreateBugReportInput): BugReport {
  const evidence: DebugEvidence[] = (input.evidence ?? []).map((item) => ({
    ...item,
    id: item.id || generateId('evidence'),
    capturedAt: item.capturedAt || nowIso(),
  }));

  if (evidence.length === 0) {
    evidence.push(
      createEvidenceFromInput({
        type: 'note',
        description: 'Initial report — no external evidence attached yet',
      }),
    );
  }

  return {
    id: generateId('bug'),
    title: input.title,
    observedBehavior: input.observedBehavior,
    expectedBehavior: input.expectedBehavior,
    environment: input.environment,
    severity: input.severity,
    reproductionStatus: input.reproductionStatus,
    evidence,
    reportedAt: nowIso(),
    reportedBy: input.reportedBy,
  };
}
