# /orbit

Main Orbit dispatcher for formal and guided ambient work.

## Input

Accept: GitHub issue URL, branch name, ticket ID, or freeform task text.

## Steps

1. Read `.cursor/orbit/orbit.yaml`.
2. Run **orbit-context** skill — establish task_id and context.
3. Run **orbit-risk-analyzer** (subagent or inline fallback).
4. Branch by risk:
   - **Trivial/small + ambient OK** → lightweight discovery, implement in chat or suggest `/orbit-implement`
   - **Medium + recommend formal** → `/orbit-discover` → `/orbit-plan` → approval → `/orbit-implement` → `/orbit-finish`
   - **Large + formal required** → full pipeline; block implementation until plan approved

5. Respect `developer_control.require_approval_before_edits`.

## Reports

Write under `.cursor/orbit/reports/{task_id}/` per profile settings.

## Fallback

If any subagent fails, continue using inline steps from agent `.md` files — do not abort the flow.
