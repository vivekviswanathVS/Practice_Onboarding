# /orbit-discover

Produce context and discovery without implementing.

## Steps

1. Read `.cursor/orbit/orbit.yaml`.
2. Run **orbit-context** if `context.md` does not exist.
3. Run **orbit-discovery** skill (formal mode).
4. Optionally run **orbit-api-frontend-analyzer** for API/cross-repo tasks.
5. Write:
   - `.cursor/orbit/reports/{task_id}/context.md`
   - `.cursor/orbit/reports/{task_id}/discovery.md`

## Discovery must include

- Task summary
- Affected areas (by repo)
- Relevant existing patterns
- Files likely to change
- Tests likely to run or add
- Risks and unknowns
- Required integrations or missing truth sources

## Stop

Do not edit application code in this command.
