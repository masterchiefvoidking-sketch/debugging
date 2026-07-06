import { describe, expect, it } from 'vitest';
import { createDebugSession } from '../src/debug-session.js';
import {
  addRootCauseHypothesis,
  createFixRecommendation,
  rankHypotheses,
} from '../src/hypothesis.js';

describe('addRootCauseHypothesis', () => {
  it('adds a hypothesis with required fields', () => {
    let session = createDebugSession({ bugReportId: 'bug_123' });
    session = addRootCauseHypothesis(session, {
      explanation: 'Race condition in cache invalidation',
      supportingEvidence: ['Log shows stale read after write'],
      confidence: 0.7,
      risks: ['May require distributed lock'],
      nextInvestigationStep: 'Add synchronization around cache write path',
    });

    expect(session.hypotheses).toHaveLength(1);
    expect(session.hypotheses[0]?.explanation).toContain('Race condition');
    expect(session.hypotheses[0]?.confidence).toBe(0.7);
  });

  it('rejects hypothesis without supporting evidence', () => {
    const session = createDebugSession({ bugReportId: 'bug_123' });

    expect(() =>
      addRootCauseHypothesis(session, {
        explanation: 'Guessing without evidence',
        supportingEvidence: [],
        confidence: 0.9,
        risks: ['Wrong fix'],
        nextInvestigationStep: 'Gather evidence first',
      }),
    ).toThrow(/supporting evidence/i);
  });

  it('rejects invalid confidence values', () => {
    const session = createDebugSession({ bugReportId: 'bug_123' });

    expect(() =>
      addRootCauseHypothesis(session, {
        explanation: 'Overconfident guess',
        supportingEvidence: ['Some log'],
        confidence: 1.5,
        risks: ['Invalid'],
        nextInvestigationStep: 'Validate confidence range',
      }),
    ).toThrow(/confidence/i);
  });
});

describe('rankHypotheses', () => {
  it('ranks hypotheses by confidence descending', () => {
    const ranked = rankHypotheses([
      {
        id: 'h1',
        explanation: 'Low confidence theory',
        supportingEvidence: ['weak signal'],
        confidence: 0.3,
        risks: ['unlikely'],
        nextInvestigationStep: 'deprioritize',
        createdAt: '2026-07-06T00:00:00.000Z',
      },
      {
        id: 'h2',
        explanation: 'High confidence theory',
        supportingEvidence: ['strong stack trace match'],
        confidence: 0.9,
        risks: ['needs verification'],
        nextInvestigationStep: 'confirm with targeted test',
        createdAt: '2026-07-06T00:00:00.000Z',
      },
    ]);

    expect(ranked[0]?.id).toBe('h2');
    expect(ranked[0]?.rank).toBe(1);
    expect(ranked[1]?.rank).toBe(2);
  });
});

describe('createFixRecommendation', () => {
  it('creates a fix recommendation linked to a hypothesis', () => {
    let session = createDebugSession({ bugReportId: 'bug_123' });
    session = addRootCauseHypothesis(session, {
      explanation: 'Null pointer in parser',
      supportingEvidence: ['Stack trace line 42'],
      confidence: 0.95,
      risks: ['Parser API change'],
      nextInvestigationStep: 'Add null guard',
    });

    const hypothesisId = session.hypotheses[0]!.id;
    const { session: updated, recommendation } = createFixRecommendation(session, {
      description: 'Add null check before parsing input',
      hypothesisId,
      priority: 'critical',
      estimatedEffort: '30 minutes',
    });

    expect(recommendation.hypothesisId).toBe(hypothesisId);
    expect(updated.fixRecommendations).toHaveLength(1);
  });

  it('rejects recommendation for unknown hypothesis', () => {
    const session = createDebugSession({ bugReportId: 'bug_123' });

    expect(() =>
      createFixRecommendation(session, {
        description: 'Fix something',
        hypothesisId: 'hypothesis_missing',
        priority: 'low',
      }),
    ).toThrow(/Hypothesis not found/);
  });
});
