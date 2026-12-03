---
id: feature.01_team_invites.ac
type: acceptance_criteria
status: verified
last_updated: 2026-12-03
---

# Acceptance Criteria — Team Invites

- **AC-01 (FR-01):** GIVEN a valid `orgId`, `email`, and `actorId` WHEN `createInvite` is called THEN a `pending` invite is stored with a 48-char hex token (24 random bytes) and an audit entry (`action: "create"`) is recorded.
- **AC-02 (FR-02):** GIVEN a `pending` invite with `now < expiresAt` WHEN `acceptInvite` is called with the matching token THEN its status becomes `accepted` and an audit entry (`action: "accept"`) is recorded.
- **AC-03 (FR-03):** GIVEN a `pending` invite with `now >= expiresAt` (including exact equality `now === expiresAt`) WHEN `acceptInvite` is called THEN it throws `ServiceError` with `status: 410` and `code: "INVITE_EXPIRED"`, and the invite remains unchanged.
- **AC-04 (FR-04):** GIVEN a `pending` invite WHEN `revokeInvite` is called THEN its status becomes `revoked` and an audit entry (`action: "revoke"`) is recorded.
- **AC-05 (FR-04):** GIVEN an `accepted` invite WHEN `revokeInvite` is called THEN it throws `ServiceError` with `status: 409` and `code: "INVITE_ALREADY_ACCEPTED"`.
- **AC-06 (FR-05):** GIVEN any state-changing operation WHEN `auditLog.list()` is inspected THEN no entry contains raw invite token strings.
