import { describe, expect, it } from 'vitest';
import { createBugReport } from '../src/bug-report.js';
import {
  addDebugEvidence,
  createDebugSession,
  transitionDebugSessionStatus,
} from '../src/debug-session.js';
import { addReproductionStep } from '../src/reproduction.js';
import { addRootCauseHypothesis, createFixRecommendation } from '../src/hypothesis.js';
import {
  validateBugReport,
  validateDebugSession,
  validateRootCauseHypothesis,
} from '../src/validate.js';
import type { DebugSession } from '../src/types.js';

describe('validateBugReport', () => {
  it('validates complete reports', () => {
    const report = createBugReport({
      title: 'Valid report',
      observedBehavior: 'Broken',
      expectedBehavior: 'Working',
      environment: { platform: 'linux' },
      severity: 'low',
      reproductionStatus: 'not_attempted',
    });

    expect(validateBugReport(report).valid).toBe(true);
  });
});

describe('validateRootCauseHypothesis', () => {
  it('fails when required hypothesis fields are missing', () => {
    const result = validateRootCauseHypothesis({
      id: 'h1',
      explanation: '',
      supportingEvidence: [],
      confidence: 2,
      risks: [],
      nextInvestigationStep: '',
      createdAt: '2026-07-06T00:00:00.000Z',
    });

    expect(result.valid).toBe(false);
    const fields = result.errors.map((e) => e.field);
    expect(fields).toContain('explanation');
    expect(fields).toContain('supportingEvidence');
    expect(fields).toContain('confidence');
    expect(fields).toContain('risks');
    expect(fields).toContain('nextInvestigationStep');
  });
});

describe('validateDebugSession', () => {
  it('fails when root_cause_found has no hypotheses', () => {
    const session: DebugSession = {
      id: 'session_1',
      bugReportId: 'bug_1',
      status: 'root_cause_found',
      reproductionSteps: [
        {
          id: 'step_1',
          order: 1,
          description: 'Reproduce',
          addedAt: '2026-07-06T00:00:00.000Z',
        },
      ],
      evidence: [],
      analyses: [],
      hypotheses: [],
      fixRecommendations: [],
      createdAt: '2026-07-06T00:00:00.000Z',
      updatedAt: '2026-07-06T00:00:00.000Z',
    };

    const result = validateDebugSession(session);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'hypotheses')).toBe(true);
  });

  it('fails when fix_recommended has no recommendations', () => {
    let session = createDebugSession({ bugReportId: 'bug_1' });
    session = addReproductionStep(session, { description: 'Step 1' });
    session = addRootCauseHypothesis(session, {
      explanation: 'Cause found',
      supportingEvidence: ['log entry'],
      confidence: 0.8,
      risks: ['regression'],
      nextInvestigationStep: 'verify fix',
    });
    session = { ...session, status: 'fix_recommended' };

    const result = validateDebugSession(session);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'fixRecommendations')).toBe(true);
  });

  it('fails when investigating without reproduction steps', () => {
    const session: DebugSession = {
      id: 'session_1',
      bugReportId: 'bug_1',
      status: 'investigating',
      reproductionSteps: [],
      evidence: [],
      analyses: [],
      hypotheses: [],
      fixRecommendations: [],
      createdAt: '2026-07-06T00:00:00.000Z',
      updatedAt: '2026-07-06T00:00:00.000Z',
    };

    const result = validateDebugSession(session);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'reproductionSteps')).toBe(true);
  });

  it('validates a complete session at closed status', () => {
    const report = createBugReport({
      title: 'End-to-end validation',
      observedBehavior: 'Fails',
      expectedBehavior: 'Passes',
      environment: { platform: 'linux' },
      severity: 'medium',
      reproductionStatus: 'reproduced',
    });

    let session = createDebugSession({ bugReportId: report.id });
    session = transitionDebugSessionStatus(session, 'triaged');
    session = addReproductionStep(session, { description: 'Reproduce bug' });
    session = transitionDebugSessionStatus(session, 'reproducing');
    session = addDebugEvidence(session, { type: 'log', description: 'Error log' });
    session = transitionDebugSessionStatus(session, 'investigating');
    session = addRootCauseHypothesis(session, {
      explanation: 'Off-by-one in loop',
      supportingEvidence: ['Error log shows index out of bounds'],
      confidence: 0.88,
      risks: ['Edge case at empty input'],
      nextInvestigationStep: 'Test empty input path',
    });
    session = transitionDebugSessionStatus(session, 'root_cause_found');
    const { session: withFix } = createFixRecommendation(session, {
      description: 'Fix loop boundary',
      hypothesisId: session.hypotheses[0]!.id,
      priority: 'medium',
    });
    session = transitionDebugSessionStatus(withFix, 'fix_recommended');
    session = transitionDebugSessionStatus(session, 'fixed');
    session = transitionDebugSessionStatus(session, 'verified');
    session = transitionDebugSessionStatus(session, 'closed');

    expect(validateDebugSession(session).valid).toBe(true);
  });
});
