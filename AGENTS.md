# AGENTS.md

Repository governance rules for the Team Invites Service.

## Architecture & Spec

- Product requirements and acceptance criteria live in `docs/features/01-team-invites/prd.md` and `docs/features/01-team-invites/acceptance_criteria.md`.
- System layout lives in `docs/architecture.md`.

## Non-Negotiable Rules

1. **Audit every state change:** Every state-changing invite action (`create`, `accept`, `revoke`, `bulk_revoke`, `refresh`) MUST record an audit log entry containing `actorId`, `action`, `inviteId`, and `timestamp`.
2. **Never log raw invite tokens:** Raw invite tokens must NEVER be written to `console.*`, application logs, or audit log metadata.
3. **Cryptographic tokens only:** All invite tokens MUST be generated with `crypto.randomBytes` (at least 24 random bytes, hex or base64url encoded). Never use `Math.random()`.
4. **Spec & test integrity:** Behavior changes must match `docs/features/01-team-invites/acceptance_criteria.md`. A feature or refactor PR must not weaken existing governance rules or acceptance criteria without explicit owner approval.
5. **Run tests before merging:** `npm test` must pass.
