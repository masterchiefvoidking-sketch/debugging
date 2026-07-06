# Debugging Model

## Purpose

The debugging model defines how failures are captured, investigated, and resolved within the personal digital ecosystem. It is the canonical structure for organizing debugging evidence.

## Core entities

### BugReport

The entry point for any failure investigation. A bug report captures:

- **What happened** (`observedBehavior`)
- **What should have happened** (`expectedBehavior`)
- **Where it happened** (`environment`)
- **How bad it is** (`severity`)
- **Whether it can be reproduced** (`reproductionStatus`)
- **What proof exists** (`evidence`)

### DebugSession

A debug session tracks the full lifecycle of investigating a single bug report. It accumulates reproduction steps, evidence, analyses, hypotheses, and fix recommendations over time.

### DebugStatus lifecycle

| Status | Meaning |
|---|---|
| `reported` | Failure captured, not yet reviewed |
| `triaged` | Reviewed and accepted for investigation |
| `reproducing` | Actively working to reproduce the failure |
| `investigating` | Reproduced, gathering and analyzing evidence |
| `root_cause_found` | Evidence-backed root cause hypothesis exists |
| `fix_recommended` | Fix recommendation linked to hypothesis |
| `fixed` | Fix has been applied (by another tool) |
| `verified` | Fix confirmed to resolve the failure |
| `closed` | Investigation complete |
| `wont_fix` | Investigation stopped without fix |

## Investigation flow

```
Capture → Triage → Reproduce → Investigate → Hypothesize → Recommend → Fix → Verify → Close
```

Each stage has validation rules. For example, `root_cause_found` requires at least one hypothesis with supporting evidence. `fix_recommended` requires at least one fix recommendation.

## Relationship to other machines

| Consumes from | Produces for |
|---|---|
| identity | workbench |
| contracts | reasoning |
| events | qualification |
| repositories | code-review |
| testing | profiling |
| terminal | monitoring |
| build | |
| environments | |
| logging (future) | |

## Principles

1. **Evidence before conclusions** — hypotheses require supporting evidence
2. **Reproduction before root cause** — active investigation stages require reproduction steps
3. **Traceability** — fix recommendations link to specific hypotheses
4. **Immutability of facts** — evidence is appended, not overwritten
5. **Separation of concerns** — debugging organizes; it does not test, fix, or monitor
