# Non-Goals

Explicit boundaries for the `debugging` engineering machine.

## debugging does NOT

### Run tests

`debugging` is not a testing framework. It does not execute test suites, assert outcomes, or manage test runners. The `testing` machine handles verification. `debugging` may consume test failure output as evidence.

### Fix code

`debugging` is not a code repair agent. It produces `FixRecommendation` artifacts but does not modify source code, create pull requests, or apply patches. Fix application is the responsibility of engineering workflows or future repair machines.

### Qualify repositories

`debugging` is not a qualification system. It does not judge whether a repository meets quality standards. The `qualification` machine may consume debugging artifacts as input.

### Replace logging

`debugging` is not a logging system. It does not ingest, store, or query log streams. It organizes log excerpts as `DebugEvidence` when provided by other tools.

### Replace terminal

`debugging` does not execute shell commands. The `terminal` machine runs commands; `debugging` captures their output as evidence.

### Profile performance

`debugging` is not a profiler. It does not measure CPU, memory, or I/O. Profile data may be attached as metric evidence.

### Monitor production

`debugging` is not an error monitoring or alerting service. It does not watch live systems, aggregate error rates, or send notifications.

### Track issues

`debugging` is not an issue tracker. It does not manage assignees, labels, milestones, or comment threads. It structures investigation data that issue trackers may reference.

### Provide a UI

`debugging` has no user interface. It is a TypeScript library consumed by other engineering tools.

### Run a server

`debugging` has no HTTP API, WebSocket, or cloud dependency. All operations are in-process function calls.

### Persist data

`debugging` has no database, file storage, or serialization layer. All data is in-memory. Persistence is a future concern for integrating machines.

## What debugging IS responsible for

- Structuring failure investigation data
- Enforcing evidence requirements for hypotheses
- Managing debug session lifecycle and status transitions
- Ranking hypotheses by confidence
- Linking fix recommendations to hypotheses
- Validating completeness of bug reports and sessions
