# Failure Model

## Failure classification

Failures in the ecosystem are classified along two axes: **severity** and **reproduction status**.

## Severity levels

| Severity | Description | Example |
|---|---|---|
| `low` | Minor inconvenience, workaround exists | Typo in log message |
| `medium` | Degraded functionality, non-blocking | Slow response under load |
| `high` | Significant feature broken | Login fails for some users |
| `critical` | Core functionality unavailable | Data loss on save |
| `blocker` | System unusable, no workaround | Application crash on startup |

Severity drives fix recommendation priority but does not bypass evidence requirements.

## Reproduction status

| Status | Description |
|---|---|
| `not_attempted` | Failure reported but not yet reproduced |
| `unreproducible` | Reproduction attempted, failure not observed |
| `intermittent` | Failure occurs inconsistently |
| `reproduced` | Failure reliably reproduced |

Reproduction status on the bug report reflects the state at report time. The debug session tracks ongoing reproduction work through reproduction steps.

## Failure types (informal)

While not encoded as enums, failures commonly fall into:

- **Errors** — explicit error messages or exceptions
- **Regressions** — previously working behavior now broken
- **Crashes** — process or application termination
- **Broken behavior** — incorrect output without explicit error
- **Unexpected state** — system in an invalid or inconsistent state

## Bug report requirements

Every failure must be captured with:

```typescript
{
  observedBehavior: string;   // What actually happened
  expectedBehavior: string;   // What should have happened
  environment: Environment;   // Where and under what conditions
  severity: FailureSeverity;  // Impact level
  reproductionStatus: ReproductionStatus;
  evidence: DebugEvidence[];  // At least one piece of evidence
}
```

Missing any required field fails validation.

## Environment context

The `Environment` type captures investigation context:

- `platform` — OS or runtime platform
- `version` — application or system version
- `runtime` — execution environment (node, browser, etc.)
- `repository` — source repository name
- `branch` — git branch
- `commit` — git commit SHA

Additional key-value pairs are allowed for domain-specific context.
