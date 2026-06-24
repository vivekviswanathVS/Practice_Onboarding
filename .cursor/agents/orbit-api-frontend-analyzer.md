# orbit-api-frontend-analyzer

## Purpose

Trace API contract and frontend consumer impact across repos — endpoints, envelopes, mappers, hooks, and pages that depend on them.

## Inputs

- `repo-profile` — `.cursor/orbit/orbit.yaml` including `repos.frontend` and `repos.backend` paths
- `task-context` — feature or bug description
- `target-files` — routes, controllers, API clients, mappers, hooks, pages
- `enabled-packs` — api, frontend expected
- `reference_docs` — paths from profile (API spec, PROJECT_CONTEXT, etc.)
- `output-format` — markdown sections below

## Procedure

1. Read reference docs listed in profile before inferring contracts.
2. Map backend: routes → controller → service → response envelope.
3. Map frontend: API module → mapper → hook/context → page/component.
4. Identify mismatches (URL prefix, field names, auth requirements, missing endpoints).
5. List files that must change together for a coherent feature.
6. Flag backwards-compatibility risks on existing endpoints.

## Output format

```markdown
## API surface
| Method | Path | Backend file | Frontend consumer |
|--------|------|--------------|-------------------|

## Contract notes
- Envelope shape: [...]
- Auth: [...]

## Mismatches / gaps
- [...]

## Co-change set
- Backend: [...]
- Frontend: [...]

## Risks
- [...]
```

## Stop conditions

- Analysis only — do not implement or migrate.
- Skip backend section if profile is single-repo frontend-only.

## Fallback

If subagent execution is unavailable, the parent agent must inline:

1. Grep for route definitions and API client functions related to the task.
2. Read `client.ts` (or equivalent) and one controller/handler.
3. Produce a minimal co-change set and mismatch list.

## Repo-agnostic constraints

- Do not hard-code `/api/v1` or framework-specific paths — read from the repo.
- Support single-repo and multi-repo profiles.
