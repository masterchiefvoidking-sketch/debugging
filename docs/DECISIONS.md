# Architecture Decisions

## ADR-001: Library-only, no server

**Decision:** `debugging` is a TypeScript library with no HTTP server or cloud dependency.

**Rationale:** Keeps the machine focused on data structures and validation. Other machines (workbench, terminal) provide execution and UI layers.

## ADR-002: In-memory only

**Decision:** No persistence layer in v0.1.0.

**Rationale:** Persistence strategies depend on ecosystem-wide contracts (identity, events, repositories). Defer until those integrations are defined.

## ADR-003: Evidence required for hypotheses

**Decision:** `addRootCauseHypothesis()` throws if `supportingEvidence` is empty.

**Rationale:** Enforces the core debugging rule: do not claim root cause without evidence. Prevents premature conclusions.

## ADR-004: Status transition validation

**Decision:** `transitionDebugSessionStatus()` enforces a finite state machine with explicit allowed transitions.

**Rationale:** Prevents skipping investigation stages (e.g., `reported` → `closed` without triage). Ensures lifecycle integrity.

## ADR-005: Append-only evidence

**Decision:** Evidence is never removed or modified after attachment.

**Rationale:** Investigation audit trail must be preserved. Corrections are made by adding new evidence, not editing old records.

## ADR-006: Confidence as 0–1 float

**Decision:** Hypothesis confidence is a number from 0 to 1, not a categorical label.

**Rationale:** Enables ranking via `rankHypotheses()` and allows fine-grained confidence expression. Tools can map ranges to labels if needed.

## ADR-007: Fix recommendations link to hypotheses

**Decision:** Every `FixRecommendation` requires a `hypothesisId` referencing an existing hypothesis.

**Rationale:** Ensures fixes are traceable to evidence-backed explanations, not arbitrary suggestions.

## ADR-008: Separate bug report and debug session

**Decision:** `BugReport` captures the initial failure; `DebugSession` tracks the investigation.

**Rationale:** A bug report may exist before investigation begins. Multiple sessions per report is a future possibility; v0.1.0 assumes one session per report.

## ADR-009: No UI

**Decision:** No visualization, dashboard, or interactive interface.

**Rationale:** UI belongs to `workbench` or other presentation machines. `debugging` provides the data model.

## ADR-010: Vitest for testing

**Decision:** Use Vitest as the test runner with TypeScript-native support.

**Rationale:** Consistent with ecosystem tooling. Fast, ESM-compatible, minimal configuration.

## ADR-011: Default evidence on bug report

**Decision:** `createBugReport()` adds a placeholder note evidence if none is provided.

**Rationale:** Ensures every bug report passes the evidence validation rule while making it clear that real evidence should be attached.

## ADR-012: Validation as separate module

**Decision:** Validation logic lives in `validate.ts`, separate from creation functions.

**Rationale:** Creation functions focus on building valid structures; validation can be run independently for auditing existing data.
