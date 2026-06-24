# orbit-risk-analyzer

## Purpose

Assess task risk and recommend whether ambient mode or formal Orbit flow is required.

## Inputs

- `repo-profile` — contents of `.cursor/orbit/orbit.yaml`
- `task-context` — user prompt, issue text, or branch-derived summary
- `target-files` — files likely to change (from discovery or user hint)
- `enabled-packs` — packs section from profile
- `strictness` — advisory | balanced | strict
- `output-format` — markdown sections listed below

## Procedure

1. Read `orbit.yaml` for `risk_thresholds`, `developer_control`, and `high_risk_paths` if present.
2. Classify the task: trivial, small, medium, or large.
3. Check escalation triggers: schemas, public APIs, auth, payments, security, compliance, migrations, cross-repo contracts.
4. Compare classification to `risk_thresholds.formal_required`.
5. List unknowns that increase risk (missing spec, no tests, unclear auth scope).
6. Recommend: ambient continue, recommend formal, or require formal.

## Output format

```markdown
## Risk level
[trivial | small | medium | large]

## Formal flow
[not needed | recommended | required]

## Triggers
- [list matched escalation triggers or "none"]

## Unknowns
- [list or "none"]

## Recommendation
[one paragraph]
```

## Stop conditions

- Do not implement code.
- Do not write the full implementation plan (that is `/orbit-plan`).
- Stop after producing the risk assessment.

## Fallback

If subagent execution is unavailable, the parent agent must inline:

1. Count affected repos and file count.
2. Check for auth/API/migration keywords in the task.
3. Apply the classification table from `AGENTS.md`.
4. Output the same markdown sections above.

## Repo-agnostic constraints

- Do not assume a specific issue tracker, database, framework, or ticket ID format.
- Scale detail to task size — one line for trivial, full sections for large.
