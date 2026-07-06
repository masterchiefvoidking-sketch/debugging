# Reproduction Model

## Purpose

Reproduction steps document how to reliably observe a failure. They bridge the gap between "something is broken" and "here is exactly how to see it break."

## ReproductionStep structure

```typescript
{
  id: string;
  order: number;           // Sequential step number (1-based)
  description: string;     // What to do
  expectedResult?: string; // What should happen at this step
  actualResult?: string;   // What actually happened
  addedAt: string;         // ISO timestamp
}
```

## Rules

1. **Ordered** — steps are numbered sequentially starting at 1
2. **Actionable** — each step describes a concrete action
3. **Observable** — expected and actual results document what to look for
4. **Append-only** — new steps are added; existing steps are not modified in place

## When reproduction steps are required

The debug session validator requires at least one reproduction step when the session reaches:

- `reproducing`
- `investigating`
- `root_cause_found`
- `fix_recommended`

This ensures investigation proceeds only after documented reproduction.

## Reproduction workflow

```
1. Add steps describing how to trigger the failure
2. Document expected vs actual results at each step
3. Attach evidence (logs, screenshots) from reproduction attempts
4. Update bug report reproductionStatus when reliability is known
```

## Intermittent failures

For intermittent failures:

- Document multiple reproduction attempts as separate steps
- Note conditions under which the failure appears (load, timing, data state)
- Set `reproductionStatus` to `intermittent` on the bug report
- Lower hypothesis confidence until reproduction is reliable

## Integration with testing

Reproduction steps are **not** automated tests. However, a future integration with the `testing` machine may convert reliable reproduction steps into regression tests after a fix is verified.
