---
name: orbit-discovery
description: >-
  Inspect repo structure, affected files, patterns, tests, and risks before
  implementation. Use before planning or substantive edits on medium+ tasks.
---

# Orbit Discovery

Read `.cursor/orbit/orbit.yaml` first. Apply only enabled packs.

## Formal mode

1. Load context from `reports/{task_id}/context.md` or current user request.
2. Inspect source roots from profile (`repos.frontend`, `repos.backend`).
3. Identify: affected files, existing patterns, tests, dependencies, risks.
4. For API work, invoke or inline `orbit-api-frontend-analyzer`.
5. For medium+ risk, invoke or inline `orbit-risk-analyzer`.
6. Write `reports/{task_id}/discovery.md` with sections:
   - Task summary
   - Affected areas
   - Relevant patterns
   - Files likely to change
   - Tests to run or add
   - Risks and unknowns

## Ambient mode

- Small tasks: mental checklist only.
- Medium/large: write discovery report when configured.

## Fallback

If schema/queue/MCP truth is unavailable, perform code-only discovery and flag "contract truth unavailable" under Risks.
