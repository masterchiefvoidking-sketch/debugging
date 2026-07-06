import { describe, expect, it } from 'vitest';
import { createBugReport } from '../src/bug-report.js';
import { addDebugEvidence, createDebugSession } from '../src/debug-session.js';
import { createFailureAnalysis } from '../src/analysis.js';

describe('createFailureAnalysis', () => {
  it('creates analysis linked to session evidence', () => {
    const report = createBugReport({
      title: 'Database connection pool exhausted',
      observedBehavior: 'Queries hang indefinitely',
      expectedBehavior: 'Queries return within SLA',
      environment: { runtime: 'node', repository: 'data-api' },
      severity: 'critical',
      reproductionStatus: 'reproduced',
    });

    let session = createDebugSession({ bugReportId: report.id });
    session = addDebugEvidence(session, {
      type: 'log',
      description: 'Pool exhaustion warning',
      content: 'pool size=0 available=0',
    });

    const evidenceId = session.evidence[0]!.id;
    const { session: updated, analysis } = createFailureAnalysis(session, {
      summary: 'Connection pool leaks under concurrent load',
      findings: [
        'Connections not released after query timeout',
        'Pool size reaches zero after ~50 concurrent requests',
      ],
      evidenceIds: [evidenceId],
    });

    expect(analysis.id).toMatch(/^analysis_/);
    expect(analysis.evidenceIds).toContain(evidenceId);
    expect(updated.analyses).toHaveLength(1);
    expect(updated.analyses[0]?.summary).toContain('Connection pool');
  });

  it('rejects analysis referencing unknown evidence', () => {
    const session = createDebugSession({ bugReportId: 'bug_123' });

    expect(() =>
      createFailureAnalysis(session, {
        summary: 'Unknown evidence reference',
        findings: ['Finding'],
        evidenceIds: ['evidence_missing'],
      }),
    ).toThrow(/unknown evidence IDs/);
  });
});
