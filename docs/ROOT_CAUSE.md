# Root Cause Analysis

## Purpose

Root cause analysis transforms collected evidence into testable explanations of why a failure occurred. It follows the principle: **do not claim root cause without evidence.**

## RootCauseHypothesis structure

```typescript
{
  id: string;
  explanation: string;           // What caused the failure
  supportingEvidence: string[];  // Citations of evidence (required, non-empty)
  confidence: number;            // 0.0 to 1.0
  risks: string[];               // Risks if this hypothesis is wrong
  nextInvestigationStep: string; // What to do next
  rank?: number;                 // Assigned by rankHypotheses()
  createdAt: string;
}
```

## Required fields

Every hypothesis must include all five substantive fields:

| Field | Rule |
|---|---|
| `explanation` | Non-empty description of the proposed cause |
| `supportingEvidence` | At least one evidence citation |
| `confidence` | Number between 0 and 1 inclusive |
| `risks` | At least one documented risk |
| `nextInvestigationStep` | Non-empty next action |

## Confidence guidelines

| Range | Meaning |
|---|---|
| 0.0 – 0.3 | Speculative, needs more evidence |
| 0.3 – 0.6 | Plausible, partially supported |
| 0.6 – 0.8 | Well-supported, likely correct |
| 0.8 – 1.0 | Strong evidence, high certainty |

Confidence is self-reported by the investigator (human or tool). `rankHypotheses()` orders hypotheses by confidence but does not validate evidence quality.

## Ranking

```typescript
const ranked = rankHypotheses(session.hypotheses);
// ranked[0] has rank: 1 (highest confidence)
```

Ranking helps prioritize which hypothesis to address first when multiple explanations exist.

## Fix recommendations

Fix recommendations link to a specific hypothesis:

```typescript
createFixRecommendation(session, {
  description: 'Add null guard before parsing',
  hypothesisId: ranked[0].id,
  priority: 'high',
  estimatedEffort: '1 hour',
});
```

A session cannot reach `fix_recommended` status without at least one fix recommendation.

## Anti-patterns

- **Claiming root cause without evidence** — rejected by validation
- **100% confidence without verification** — allowed but discouraged
- **Fix without hypothesis** — fix recommendations require a linked hypothesis
- **Ignoring risks** — every hypothesis must document what could go wrong

## Status gate

The `root_cause_found` status requires at least one valid hypothesis. This gate ensures the investigation has produced an evidence-backed explanation before recommending fixes.
