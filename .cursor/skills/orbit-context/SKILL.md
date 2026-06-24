---
name: orbit-context
description: >-
  Gather and normalize Orbit task context from plain text, branch, or GitHub.
  Use when starting formal Orbit flow or when task identity is unclear.
---

# Orbit Context

Read `.cursor/orbit/orbit.yaml` before acting.

## Formal mode

1. Resolve task input: plain text, branch name, GitHub issue URL, or linked doc.
2. Derive `task_id`: issue key, branch slug, or `{date}-{short-slug}`.
3. Write `.cursor/orbit/reports/{task_id}/context.md` with:
   - Task summary
   - Source (user / branch / issue)
   - Repos in scope (frontend, backend, or both)
   - Open questions
4. Update `.cursor/orbit/state/current-task.yaml` with task_id and mode.

## Ambient mode

- Keep context internal unless task is medium/large and `auto_write_reports` applies.
- Still derive task_id for traceability when writing reports.

## Fallback

If GitHub/Jira/Linear is unavailable, proceed from the user prompt and note missing issue context as a risk.

Do not block on missing issue tracker unless `task_sources.*.required: true` in profile.
