# Orbit Harness

This repository uses Orbit, a portable Cursor AI harness.

## Command approval (required)

When running any terminal command, the Shell tool **`description`** field is what appears in Cursor's **Allow** button. It MUST state **Purpose, Scope, Risk, and Command** — not a filename or vague label like "Run tests". See `.cursor/rules/core/orbit-commands.mdc`.

Before making substantive changes:

1. Read `.cursor/orbit/orbit.yaml` if it exists.
2. Classify the task as trivial, small, medium, or large.
3. Apply only enabled rule packs and repo overrides.
4. Use ambient Orbit for normal work.
5. Escalate to formal Orbit when the task affects schemas, public APIs, auth, payments, security, compliance, cross-service contracts, migrations, or broad architecture.
6. Preserve user changes and keep edits scoped.
7. Validate using commands configured in `.cursor/orbit/orbit.yaml`.
8. **Every Shell tool call:** full command description in the tool's `description` parameter (Allow UI) plus the same text in chat.

## Task classification

| Size | Examples | Behavior |
|------|----------|----------|
| Trivial | Typo, comment, small rename | Minimal context; smallest safe edit |
| Small | Isolated bug fix, one component change | Lightweight discovery; validate touched area |
| Medium | Multiple files, API behavior, shared helpers | Discovery report + concise plan; recommend formal flow |
| Large | Schema migration, auth, public API contract, cross-repo changes | Require formal Orbit flow and approval when configured |

## Formal Orbit flow

1. Context
2. Discovery
3. Plan
4. Approval when required
5. Implementation
6. Validation
7. Handoff

Use `/orbit`, `/orbit-discover`, `/orbit-plan`, `/orbit-implement`, and `/orbit-finish` for the formal lifecycle.

If an integration or tool is unavailable, degrade gracefully unless the repo profile marks it as required.
