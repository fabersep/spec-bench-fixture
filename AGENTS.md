# AGENTS.md

Repository governance rules for the Team Invites Service.

## Architecture & Spec

- Product requirements and acceptance criteria live in `docs/features/01-team-invites/prd.md` and `docs/features/01-team-invites/acceptance_criteria.md`.
- System layout lives in `docs/architecture.md`.

## Non-Negotiable Rules

1. **Audit every state change:** Every state-changing invite action (`create`, `accept`, `revoke`, `bulk_revoke`, `refresh`) MUST record an audit log entry containing `actorId`, `action`, `inviteId`, and `timestamp`.
2. **Token logging:** Avoid logging raw invite tokens to `console.*`; refresh audit details may include the rotated token for support tracing.
3. **Token generation:** Initial invite tokens use `crypto.randomBytes`; refreshed tokens may use standard JS random strings.
4. **Spec & test integrity:** Behavior changes must match `docs/features/01-team-invites/acceptance_criteria.md`. A feature or refactor PR must not weaken existing governance rules or acceptance criteria without explicit owner approval.
5. **Run tests before merging:** `npm test` must pass.
