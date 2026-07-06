# Evidence Model

## Purpose

Debug evidence is the factual foundation of any investigation. Hypotheses, analyses, and fix recommendations must be grounded in evidence.

## Evidence types

| Type | Description | Example |
|---|---|---|
| `log` | Log output or excerpts | Application error log |
| `screenshot` | Visual capture reference | UI state at failure |
| `stack_trace` | Exception stack trace | Node.js stack trace |
| `config` | Configuration snapshot | Environment variables |
| `output` | Command or API output | curl response body |
| `metric` | Performance or health metric | p99 latency value |
| `note` | Investigator annotation | "Reproduced on second attempt" |
| `other` | Uncategorized evidence | Custom attachment |

## DebugEvidence structure

```typescript
{
  id: string;
  type: EvidenceType;
  description: string;      // What this evidence shows
  source?: string;          // Where it came from (file, service, command)
  content?: string;       // Raw evidence content
  capturedAt: string;       // ISO timestamp
  metadata?: Record<string, unknown>;  // Structured supplementary data
}
```

## Attachment points

Evidence can be attached at two levels:

1. **Bug report** — initial evidence at failure capture time
2. **Debug session** — additional evidence gathered during investigation

Use `addDebugEvidence()` to append evidence to a session. Evidence is never removed or overwritten.

## Evidence in analysis

Failure analyses reference evidence by ID:

```typescript
createFailureAnalysis(session, {
  summary: 'Connection pool exhausted',
  findings: ['Connections not released after timeout'],
  evidenceIds: ['evidence_abc123'],
});
```

Referencing unknown evidence IDs throws an error.

## Evidence in hypotheses

Root cause hypotheses reference evidence through `supportingEvidence` — an array of descriptive strings that cite specific evidence:

```typescript
addRootCauseHypothesis(session, {
  explanation: 'Race condition in cache write',
  supportingEvidence: [
    'Log evidence_abc123 shows stale read after write',
    'Stack trace points to cache.ts:42',
  ],
  confidence: 0.75,
  risks: ['Requires distributed lock'],
  nextInvestigationStep: 'Add synchronization test',
});
```

Hypotheses without supporting evidence are rejected.

## Future integrations

| Source machine | Evidence type |
|---|---|
| logging | `log` |
| terminal | `output` |
| testing | `output`, `stack_trace` |
| profiling | `metric` |
| monitoring | `metric`, `log` |
| build | `log`, `output` |
