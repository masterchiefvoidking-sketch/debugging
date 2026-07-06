import { describe, expect, it } from 'vitest';
import { createBugReport } from '../src/bug-report.js';
import {
  addDebugEvidence,
  createDebugSession,
  transitionDebugSessionStatus,
} from '../src/debug-session.js';
import { addReproductionStep } from '../src/reproduction.js';
import { addRootCauseHypothesis, createFixRecommendation } from '../src/hypothesis.js';
import { getAllowedTransitions, isValidStatusTransition } from '../src/validate.js';

describe('createDebugSession', () => {
  it('creates a session linked to a bug report', () => {
    const report = createBugReport({
      title: 'Memory leak',
      observedBehavior: 'RSS grows unbounded',
      expectedBehavior: 'Memory stabilizes after requests complete',
      environment: { runtime: 'node' },
      severity: 'high',
      reproductionStatus: 'reproduced',
    });

    const session = createDebugSession({ bugReportId: report.id });

    expect(session.id).toMatch(/^session_/);
    expect(session.bugReportId).toBe(report.id);
    expect(session.status).toBe('reported');
    expect(session.reproductionSteps).toHaveLength(0);
    expect(session.createdAt).toBeTruthy();
  });
});

describe('debug session lifecycle', () => {
  function buildSession() {
    const report = createBugReport({
      title: 'Regression in checkout',
      observedBehavior: 'Cart total is wrong',
      expectedBehavior: 'Cart total matches item prices',
      environment: { repository: 'shop', branch: 'release' },
      severity: 'blocker',
      reproductionStatus: 'reproduced',
    });

    let session = createDebugSession({ bugReportId: report.id });
    session = transitionDebugSessionStatus(session, 'triaged');
    session = addReproductionStep(session, {
      description: 'Add two items to cart',
      expectedResult: 'Total is sum of prices',
      actualResult: 'Total is zero',
    });
    session = transitionDebugSessionStatus(session, 'reproducing');
    session = addDebugEvidence(session, {
      type: 'log',
      description: 'Cart calculation log',
      content: 'total=0 items=2',
    });
    session = transitionDebugSessionStatus(session, 'investigating');
    session = addRootCauseHypothesis(session, {
      explanation: 'Discount multiplier applied incorrectly when cart has multiple items',
      supportingEvidence: ['Cart calculation log shows total=0 with items=2'],
      confidence: 0.85,
      risks: ['Fix may affect single-item carts'],
      nextInvestigationStep: 'Trace discount function with two-item fixture',
    });
    session = transitionDebugSessionStatus(session, 'root_cause_found');
    const { session: withFix } = createFixRecommendation(session, {
      description: 'Guard discount multiplier when item count > 1',
      hypothesisId: session.hypotheses[0]!.id,
      priority: 'high',
      estimatedEffort: '2 hours',
    });
    session = transitionDebugSessionStatus(withFix, 'fix_recommended');
    session = transitionDebugSessionStatus(session, 'fixed');
    session = transitionDebugSessionStatus(session, 'verified');
    session = transitionDebugSessionStatus(session, 'closed');

    return session;
  }

  it('progresses through the full lifecycle', () => {
    const session = buildSession();
    expect(session.status).toBe('closed');
    expect(session.reproductionSteps).toHaveLength(1);
    expect(session.evidence).toHaveLength(1);
    expect(session.hypotheses).toHaveLength(1);
    expect(session.fixRecommendations).toHaveLength(1);
  });

  it('rejects invalid status transitions', () => {
    const session = createDebugSession({ bugReportId: 'bug_123' });

    expect(() => transitionDebugSessionStatus(session, 'closed')).toThrow(
      /Invalid status transition/,
    );
    expect(() => transitionDebugSessionStatus(session, 'root_cause_found')).toThrow(
      /Invalid status transition/,
    );
  });

  it('allows wont_fix from triaged', () => {
    let session = createDebugSession({ bugReportId: 'bug_123' });
    session = transitionDebugSessionStatus(session, 'triaged');
    session = transitionDebugSessionStatus(session, 'wont_fix');
    expect(session.status).toBe('wont_fix');
  });
});

describe('status transitions', () => {
  it('reports allowed transitions per status', () => {
    expect(getAllowedTransitions('reported')).toEqual(['triaged']);
    expect(getAllowedTransitions('investigating')).toEqual(['root_cause_found', 'wont_fix']);
    expect(getAllowedTransitions('closed')).toEqual([]);
  });

  it('validates transition pairs', () => {
    expect(isValidStatusTransition('reported', 'triaged')).toBe(true);
    expect(isValidStatusTransition('reported', 'closed')).toBe(false);
    expect(isValidStatusTransition('fixed', 'verified')).toBe(true);
  });
});
