# /orbit-plan

Convert discovery into an implementation plan.

## Steps

1. Read `.cursor/orbit/orbit.yaml`.
2. Require `discovery.md` for medium/large tasks — run `/orbit-discover` first if missing.
3. Run **orbit-implementation-planning** skill.
4. Write `.cursor/orbit/reports/{task_id}/plan.md`.

## Plan must include

- Proposed approach
- Files to change (frontend / backend)
- Test plan
- Validation plan (exact commands from profile)
- Rollback notes for risky work
- Open blockers

## Approval

If `require_approval_before_edits` applies, present the plan and **wait for user approval** before `/orbit-implement`.

## Stop

Do not implement code in this command.
