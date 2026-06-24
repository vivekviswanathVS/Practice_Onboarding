# /orbit-finish

Validate, review, and produce handoff.

## Steps

1. Read `.cursor/orbit/orbit.yaml`.
2. Run validation commands when appropriate:
   - Frontend: lint, build, test (from `commands.frontend`)
   - Backend: test, lint (from `commands.backend`)
   - Respect `auto_run_tests: ask` — confirm before long runs
   - **Shell tool `description`:** Purpose + Scope + Risk + Command for each run (`orbit-commands.mdc`)
3. Run **orbit-review** skill (code-reviewer subagent or inline fallback).
4. Write:
   - `.cursor/orbit/reports/{task_id}/validation.md` — commands run, pass/fail
   - `.cursor/orbit/reports/{task_id}/handoff.md` — summary for the user

## Handoff must include

- What changed and why
- How it was validated
- Remaining risks or follow-ups
- Links to key files touched

## Optional

Note repeated gaps as suggestions for `rules/overrides/` — ask before editing rule files.
