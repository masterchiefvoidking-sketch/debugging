import { describe, expect, it } from 'vitest';
import { createBugReport } from '../src/bug-report.js';
import { validateBugReport } from '../src/validate.js';
import type { BugReport } from '../src/types.js';

describe('createBugReport', () => {
  it('creates a bug report with all required fields', () => {
    const report = createBugReport({
      title: 'Login fails with valid credentials',
      observedBehavior: 'User sees "Invalid credentials" error',
      expectedBehavior: 'User is authenticated and redirected to dashboard',
      environment: { platform: 'linux', runtime: 'node', version: '22.0.0' },
      severity: 'high',
      reproductionStatus: 'reproduced',
    });

    expect(report.id).toMatch(/^bug_/);
    expect(report.title).toBe('Login fails with valid credentials');
    expect(report.observedBehavior).toContain('Invalid credentials');
    expect(report.expectedBehavior).toContain('authenticated');
    expect(report.environment.platform).toBe('linux');
    expect(report.severity).toBe('high');
    expect(report.reproductionStatus).toBe('reproduced');
    expect(report.evidence.length).toBeGreaterThan(0);
    expect(report.reportedAt).toBeTruthy();
  });

  it('accepts custom evidence', () => {
    const report = createBugReport({
      title: 'Crash on startup',
      observedBehavior: 'Process exits with code 1',
      expectedBehavior: 'Process starts normally',
      environment: { platform: 'darwin' },
      severity: 'critical',
      reproductionStatus: 'reproduced',
      evidence: [
        {
          id: 'evidence_custom',
          type: 'stack_trace',
          description: 'Segfault in native module',
          content: 'Error: SIGSEGV',
          capturedAt: '2026-07-06T00:00:00.000Z',
        },
      ],
    });

    expect(report.evidence).toHaveLength(1);
    expect(report.evidence[0]?.id).toBe('evidence_custom');
    expect(report.evidence[0]?.type).toBe('stack_trace');
  });

  it('passes validation for a complete report', () => {
    const report = createBugReport({
      title: 'API returns 500',
      observedBehavior: 'GET /users returns HTTP 500',
      expectedBehavior: 'GET /users returns HTTP 200 with user list',
      environment: { repository: 'api-service', branch: 'main' },
      severity: 'medium',
      reproductionStatus: 'intermittent',
    });

    const validation = validateBugReport(report);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toHaveLength(0);
  });
});

describe('validateBugReport', () => {
  it('fails when required fields are missing', () => {
    const invalid = {
      id: 'bug_test',
      title: '',
      observedBehavior: '',
      expectedBehavior: '',
      environment: {},
      severity: 'high',
      reproductionStatus: 'not_attempted',
      evidence: [],
      reportedAt: new Date().toISOString(),
    } as BugReport;

    const validation = validateBugReport(invalid);
    expect(validation.valid).toBe(false);
    expect(validation.errors.length).toBeGreaterThan(0);

    const fields = validation.errors.map((e) => e.field);
    expect(fields).toContain('title');
    expect(fields).toContain('observedBehavior');
    expect(fields).toContain('expectedBehavior');
    expect(fields).toContain('environment');
    expect(fields).toContain('evidence');
  });
});
