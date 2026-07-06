# debugging

The canonical **debugging engineering machine** for the personal digital ecosystem.

`debugging` investigates failures, errors, regressions, crashes, broken behavior, and unexpected system states. It organizes debugging evidence so other engineering tools can capture, classify, reproduce, investigate, and summarize failures.

## What debugging is

`debugging` is a **structured failure investigation library**. It provides types and functions to:

- **Capture** bug reports with observed vs expected behavior
- **Classify** failures by severity and reproduction status
- **Reproduce** failures through ordered reproduction steps
- **Investigate** with evidence attachment and failure analysis
- **Hypothesize** root causes with confidence ranking
- **Recommend** fixes linked to hypotheses

It produces structured artifacts:

| Artifact | Purpose |
|---|---|
| `BugReport` | Initial failure capture |
| `DebugSession` | Lifecycle of an investigation |
| `ReproductionStep` | Ordered steps to reproduce a failure |
| `DebugEvidence` | Logs, stack traces, configs, metrics, notes |
| `FailureAnalysis` | Summarized findings from evidence |
| `RootCauseHypothesis` | Evidence-backed explanation of cause |
| `FixRecommendation` | Suggested fix linked to a hypothesis |

## What debugging is not

`debugging` is **not**:

- A **testing framework** — it does not run tests
- A **logging system** — it organizes evidence, not log ingestion
- A **profiler** — it does not measure performance
- A **code repair agent** — it recommends fixes, it does not apply them
- A **CI system** — it does not gate builds
- An **error monitoring service** — it does not watch production
- An **issue tracker** — it structures investigation data, not tickets

See [docs/NON_GOALS.md](docs/NON_GOALS.md) for the full boundary definition.

## How debugging differs from related tools

| Tool | Role | debugging relationship |
|---|---|---|
| **testing** | Verifies expected behavior automatically | debugging consumes test failures as evidence |
| **logging** | Records runtime events | debugging organizes log excerpts as evidence |
| **profiling** | Measures performance characteristics | debugging may reference profile data as evidence |
| **monitoring** | Watches system health over time | debugging investigates alerts as bug reports |
| **qualification** | Judges repository readiness | debugging feeds qualification with failure data |
| **terminal** | Executes commands | debugging captures command output as evidence |
| **build** | Compiles and packages artifacts | debugging investigates build failures |

`debugging` sits at the center of **failure investigation** — it connects evidence from other machines into a coherent investigation narrative.

## Installation

```bash
npm install @ecosystem/debugging
```

## Example usage

```typescript
import {
  createBugReport,
  createDebugSession,
  addReproductionStep,
  addDebugEvidence,
  createFailureAnalysis,
  addRootCauseHypothesis,
  rankHypotheses,
  createFixRecommendation,
  transitionDebugSessionStatus,
  validateBugReport,
  validateDebugSession,
} from '@ecosystem/debugging';

// 1. Capture the failure
const report = createBugReport({
  title: 'Checkout total incorrect with multiple items',
  observedBehavior: 'Cart total shows $0.00 with 2 items',
  expectedBehavior: 'Cart total equals sum of item prices',
  environment: { repository: 'shop', branch: 'main', runtime: 'node' },
  severity: 'high',
  reproductionStatus: 'reproduced',
});

validateBugReport(report); // { valid: true, errors: [] }

// 2. Open a debug session
let session = createDebugSession({ bugReportId: report.id });
session = transitionDebugSessionStatus(session, 'triaged');

// 3. Document reproduction
session = addReproductionStep(session, {
  description: 'Add two items priced at $10 each to cart',
  expectedResult: 'Total is $20.00',
  actualResult: 'Total is $0.00',
});

// 4. Attach evidence
session = transitionDebugSessionStatus(session, 'reproducing');
session = addDebugEvidence(session, {
  type: 'log',
  description: 'Cart calculation debug output',
  content: 'items=2 total=0 discount_multiplier=0',
});

// 5. Analyze and hypothesize
session = transitionDebugSessionStatus(session, 'investigating');
const { session: analyzed } = createFailureAnalysis(session, {
  summary: 'Discount multiplier zeroes total for multi-item carts',
  findings: ['discount_multiplier set to 0 when items > 1'],
  evidenceIds: [session.evidence[0]!.id],
});

session = addRootCauseHypothesis(analyzed, {
  explanation: 'Discount logic incorrectly zeroes multiplier for carts with more than one item',
  supportingEvidence: ['Cart calculation debug output shows discount_multiplier=0'],
  confidence: 0.87,
  risks: ['Fix may affect promotional pricing'],
  nextInvestigationStep: 'Trace discount function with two-item fixture',
});

const ranked = rankHypotheses(session.hypotheses);

// 6. Recommend a fix
session = transitionDebugSessionStatus(session, 'root_cause_found');
const { session: withFix, recommendation } = createFixRecommendation(session, {
  description: 'Only apply zero multiplier when cart is empty, not when items > 1',
  hypothesisId: ranked[0]!.id,
  priority: 'high',
});

session = transitionDebugSessionStatus(withFix, 'fix_recommended');
validateDebugSession(session);
```

## Debug session lifecycle

```
reported → triaged → reproducing → investigating → root_cause_found
                                                        ↓
                                              fix_recommended → fixed → verified → closed

Any active stage may transition to wont_fix → closed
```

## Debugging rules

Every bug report must include:

- Observed behavior
- Expected behavior
- Environment
- Severity
- Reproduction status
- Evidence

Every root cause hypothesis must include:

- Explanation
- Supporting evidence
- Confidence (0–1)
- Risks
- Next investigation step

**Do not claim root cause without evidence.**

## Documentation

- [DEBUGGING_MODEL.md](docs/DEBUGGING_MODEL.md) — Core debugging concepts
- [FAILURE_MODEL.md](docs/FAILURE_MODEL.md) — Failure classification
- [REPRODUCTION_MODEL.md](docs/REPRODUCTION_MODEL.md) — Reproduction steps
- [EVIDENCE_MODEL.md](docs/EVIDENCE_MODEL.md) — Evidence types and attachment
- [ROOT_CAUSE.md](docs/ROOT_CAUSE.md) — Hypothesis and ranking rules
- [NON_GOALS.md](docs/NON_GOALS.md) — Explicit boundaries
- [DECISIONS.md](docs/DECISIONS.md) — Architecture decisions

## Current limitations

- **No persistence** — all data is in-memory; no database or file storage
- **No integrations** — does not yet consume identity, contracts, events, or logging
- **No UI** — library only, no visualization
- **No server** — no HTTP API or cloud dependency
- **Manual evidence** — evidence must be attached explicitly; no automatic log ingestion
- **Single-session scope** — no cross-session correlation or deduplication

## Development

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
npm audit
```

## License

MIT
