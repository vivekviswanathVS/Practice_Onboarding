# Orbit Profile

`orbit.yaml` is the single source of repo-specific truth for this harness.

## After `/orbit-init`

- `initialized` becomes `true`
- `repos.frontend` and `repos.backend` paths are filled (for multi-repo projects)
- Commands are detected from package managers
- Generated context appears in `generated/`

## Reports

Formal and medium/large ambient tasks write artifacts under:

```
reports/{task_id}/
  context.md
  discovery.md
  plan.md
  validation.md
  handoff.md
```

Task IDs come from issue trackers, branch names, or a slug derived from the request.

## State

Active task pointer: `state/current-task.yaml` (created during formal flow).
