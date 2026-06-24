# /orbit-init

Bootstrap Orbit for this repository.

## Steps

1. **Read-only detection first** — do not overwrite custom files without merging.

Detect:
- Languages, frameworks, package managers
- `repos.frontend` / `repos.backend` paths (same repo vs multi-repo)
- Lint, test, build commands
- Source and test roots
- API routes, migrations, CI files
- Existing `.cursor` rules, skills, agents — preserve user content

2. **Update `.cursor/orbit/orbit.yaml`**
   - Set `orbit.initialized: true`
   - Fill `repo.name`, `repos.*`, `commands.*`
   - Enable packs based on detection (`api`, `frontend`, `database`, `security`)

3. **Generate context** under `.cursor/orbit/generated/`:
   - Repo maps, route summaries, validation command cheat sheet
   - Mark files as machine-owned

4. **Summarize** for the user: detected stacks, enabled packs, commands, next steps.

## Safety

- Never delete existing overrides or user-authored rules.
- Ask before overwriting an existing `orbit.yaml` with conflicting keys.
- Degrade gracefully when backend repo path is not accessible.

## Output

Print detection summary and suggest running `/orbit` with the user's next task.
