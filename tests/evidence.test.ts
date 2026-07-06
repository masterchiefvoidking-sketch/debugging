import { describe, expect, it } from 'vitest';
import { createBugReport } from '../src/bug-report.js';
import { addDebugEvidence, createDebugSession } from '../src/debug-session.js';
import { createDebugEvidence, findEvidenceById, mergeEvidence } from '../src/evidence.js';

describe('debug evidence', () => {
  it('creates standalone evidence', () => {
    const evidence = createDebugEvidence({
      type: 'stack_trace',
      description: 'Unhandled promise rejection',
      content: 'TypeError: Cannot read property x',
      source: 'runtime',
    });

    expect(evidence.id).toMatch(/^evidence_/);
    expect(evidence.type).toBe('stack_trace');
    expect(evidence.capturedAt).toBeTruthy();
  });

  it('attaches evidence to a debug session', () => {
    const report = createBugReport({
      title: 'Timeout error',
      observedBehavior: 'Request times out after 30s',
      expectedBehavior: 'Request completes within 5s',
      environment: { runtime: 'node' },
      severity: 'high',
      reproductionStatus: 'intermittent',
    });

    let session = createDebugSession({ bugReportId: report.id });
    session = addDebugEvidence(session, {
      type: 'metric',
      description: 'p99 latency spike',
      metadata: { p99: 32000, threshold: 5000 },
    });

    expect(session.evidence).toHaveLength(1);
    expect(session.evidence[0]?.type).toBe('metric');
    expect(session.evidence[0]?.metadata?.p99).toBe(32000);
  });

  it('finds and merges evidence by id', () => {
    const a = createDebugEvidence({ type: 'log', description: 'First log' });
    const b = createDebugEvidence({ type: 'log', description: 'Second log' });
    const updated = { ...a, description: 'Updated first log' };

    expect(findEvidenceById([a, b], a.id)?.description).toBe('First log');

    const merged = mergeEvidence([a, b], [updated]);
    expect(merged).toHaveLength(2);
    expect(findEvidenceById(merged, a.id)?.description).toBe('Updated first log');
  });
});
