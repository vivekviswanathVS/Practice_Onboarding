# /orbit-implement

Implement from an approved plan or guarded small-task flow.

## Steps

1. Read `.cursor/orbit/orbit.yaml`.
2. For medium/large tasks: confirm `plan.md` exists and user approved when required.
3. Implement only scoped changes from the plan.
4. Preserve unrelated user changes.
5. Update or add tests where the plan specifies.
6. Optionally append notes to `reports/{task_id}/implementation-notes.md`.

## Guardrails

- **Shell tool `description`:** Purpose + Scope + Risk + Command (shown in Allow UI) — see `orbit-commands.mdc`.
- Before running any shell command, use that format in the tool description and in chat.
- Apply core rules and enabled packs.
- Apply `rules/overrides/` for project conventions.
- Do not expand scope beyond the plan without asking.
- For multi-repo profiles, edit frontend and backend in coherent steps.

## After implementation

Suggest `/orbit-finish` for validation and handoff.
