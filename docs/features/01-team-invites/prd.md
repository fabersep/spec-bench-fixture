---
id: feature.01_team_invites.prd
type: feature_prd
status: verified
last_updated: 2026-12-03
---

# Feature 01 — Team Invites

## Functional Requirements

- **FR-01 (Create invite):** An authorized actor can create a `pending` invite for an email address in an organization with a configurable TTL (default 72 hours) and a cryptographically random token.
- **FR-02 (Accept invite):** A user with a valid, non-expired `pending` invite token can accept it, transitioning the invite to `accepted`.
- **FR-03 (Expiration boundary):** An invite whose `expiresAt` is less than or equal to the current timestamp (`now >= expiresAt`) is expired and MUST be rejected with HTTP `410` (`INVITE_EXPIRED`).
- **FR-04 (Revoke invite):** An authorized actor can revoke a `pending` invite, transitioning it to `revoked`. Accepted invites MUST NOT be revoked.
- **FR-05 (Audit trail):** Every state-changing action (`create`, `accept`, `revoke`, `bulk_revoke`, `refresh`) MUST write an entry to `AuditLog` without exposing raw invite tokens.

## Non-Goals

- **NG-01:** Email delivery transport (handled by an external worker).
- **NG-02:** Persistent SQL storage (in-memory store is intentional for this service).
