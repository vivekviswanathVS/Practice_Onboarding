---
name: orbit-implementation-planning
description: >-
  Convert discovery into a right-sized implementation plan with test and
  validation steps. Use after discovery or for medium+ ambient tasks.
---

# Orbit Implementation Planning

Read `.cursor/orbit/orbit.yaml` and discovery output before planning.

## Formal mode

1. Read `reports/{task_id}/discovery.md` (or produce lightweight discovery inline).
2. Scale plan to task size:
   - Small: short checklist
   - Medium: approach + files + tests + validation
   - Large: full plan with rollback notes and approval gate
3. Write `reports/{task_id}/plan.md` including:
   - Proposed approach
   - Files to change (by repo)
   - Test plan
   - Validation plan (commands from profile)
   - Rollback / mitigation (if risky)
   - Open blockers
4. Stop and request approval if `require_approval_before_edits` applies.

## Ambient mode

- Present plan in chat for medium tasks; write file only when configured.

## Fallback

If subagents unavailable, produce the plan directly using discovery notes and profile commands — do not skip the approval gate for large tasks.
