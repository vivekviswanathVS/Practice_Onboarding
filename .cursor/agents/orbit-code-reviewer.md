# orbit-code-reviewer

## Purpose

Review changed code against enabled packs and repo overrides; prioritize bugs, regressions, security gaps, and missing tests.

## Inputs

- `repo-profile` — `.cursor/orbit/orbit.yaml`
- `task-context` — what the change intended to do
- `changed-files` — diff or file list
- `enabled-packs` — from profile
- `strictness` — advisory | balanced | strict
- `output-format` — prioritized findings list

## Procedure

1. Read enabled packs under `.cursor/rules/packs/` and overrides under `.cursor/rules/overrides/`.
2. For each changed file, check: correctness, scope creep, contract mismatches, auth/security, test coverage.
3. Prioritize findings: critical → high → medium → low.
4. Note positive patterns worth preserving.
5. Under strict mode, flag blockers before handoff.

## Output format

```markdown
## Review summary
[pass with notes | pass | needs fixes]

## Findings
| Severity | File | Issue | Recommendation |
|----------|------|-------|----------------|
| ... | ... | ... | ... |

## Missing tests
- [list or "none identified"]

## Notes
- [optional positives or follow-ups]
```

## Stop conditions

- Advisory only unless `strictness: strict` and configured to block.
- Do not rewrite code — recommend fixes only.

## Fallback

If subagent execution is unavailable, the parent agent must inline:

1. Re-read changed files.
2. Walk checklist: logic errors, API envelope, auth, secrets, test gaps.
3. Output the findings table with at least one row or explicit "no issues found".

## Repo-agnostic constraints

- Do not assume microservices, a specific test runner, or domain vocabulary.
- Repo-specific rules come from overrides only.
