---
name: orbit-review
description: >-
  Review changes against enabled packs and repo overrides. Use at finish or
  after substantive implementation.
---

# Orbit Review

Read `.cursor/orbit/orbit.yaml` and apply enabled packs plus `rules/overrides/`.

## Formal mode (/orbit-finish)

1. Determine changed files (git diff or session edits).
2. Invoke `orbit-code-reviewer` subagent OR run inline fallback from `.cursor/agents/orbit-code-reviewer.md`.
3. Run validation commands from profile when `auto_run_tests` allows.
4. Append results to `reports/{task_id}/validation.md`.
5. Write `reports/{task_id}/handoff.md`: what changed, why, validation, remaining risk.

## Ambient mode

- Summarize review in chat for small tasks.
- Full review + validation for medium/large when `ambient_review: enabled`.

## Fallback

Inline the code-reviewer checklist if subagents are unavailable. Never skip security/auth checks when the security pack is enabled.
