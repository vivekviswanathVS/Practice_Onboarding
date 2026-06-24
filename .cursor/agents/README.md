# Specialist Agents (MVP)

Portable subagent prompts. Each file uses the Teaching Guide seven-section template.

| Agent | When to use |
|-------|-------------|
| `orbit-risk-analyzer.md` | Classify task size; recommend ambient vs formal flow |
| `orbit-code-reviewer.md` | Finish step; review diffs against packs and overrides |
| `orbit-api-frontend-analyzer.md` | API + consumer impact (any stack with HTTP client + server) |

## Input contract (all agents)

- Repo profile from `orbit.yaml`
- Task context
- Target or changed files
- Enabled packs and strictness

## Fallback

Every agent includes inline steps when Cursor subagents are unavailable. Skills and commands must use those fallbacks — never hard-fail.

## Adding agents

Copy an existing agent file, keep sections identical, narrow the domain. Do not hard-code framework names, paths, or ticket ID formats.
