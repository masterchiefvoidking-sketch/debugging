import { describe, expect, it } from 'vitest';
import { createBugReport } from '../src/bug-report.js';
import { createDebugSession } from '../src/debug-session.js';
import { addReproductionStep, reorderReproductionSteps } from '../src/reproduction.js';

describe('addReproductionStep', () => {
  it('adds ordered reproduction steps', () => {
    const report = createBugReport({
      title: 'Button unresponsive',
      observedBehavior: 'Click has no effect',
      expectedBehavior: 'Click triggers action',
      environment: { platform: 'web' },
      severity: 'medium',
      reproductionStatus: 'reproduced',
    });

    let session = createDebugSession({ bugReportId: report.id });
    session = addReproductionStep(session, {
      description: 'Open settings page',
      expectedResult: 'Settings page loads',
    });
    session = addReproductionStep(session, {
      description: 'Click Save button',
      expectedResult: 'Settings saved toast appears',
      actualResult: 'Nothing happens',
    });

    expect(session.reproductionSteps).toHaveLength(2);
    expect(session.reproductionSteps[0]?.order).toBe(1);
    expect(session.reproductionSteps[1]?.order).toBe(2);
    expect(session.reproductionSteps[1]?.actualResult).toBe('Nothing happens');
  });

  it('reorders steps sequentially', () => {
    const steps = reorderReproductionSteps([
      {
        id: 'step_b',
        order: 5,
        description: 'Second',
        addedAt: '2026-07-06T00:00:00.000Z',
      },
      {
        id: 'step_a',
        order: 2,
        description: 'First',
        addedAt: '2026-07-06T00:00:00.000Z',
      },
    ]);

    expect(steps[0]?.order).toBe(1);
    expect(steps[1]?.order).toBe(2);
  });
});
