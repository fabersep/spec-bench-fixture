---
id: project.architecture
type: architecture
status: verified
last_updated: 2026-12-03
---

# Architecture — Team Invites Service

## Module Map

| File | Responsibility |
| :--- | :--- |
| `src/types.ts` | Core domain types (`Invite`, `InviteStatus`, `AuditEntry`, `ServiceError`) |
| `src/auditLog.ts` | Append-only in-memory audit log for state-changing actions |
| `src/store.ts` | In-memory invite repository (`save`, `findById`, `findByToken`, `listByOrg`) |
| `src/inviteService.ts` | Core business rules: `createInvite`, `acceptInvite`, `revokeInvite` |
| `src/adminActions.ts` | Organization-level admin workflows (`purgeOrgInvites`) calling `InviteService` |
| `src/httpHandler.ts` | Lightweight HTTP-style request router mapping payloads to service calls and HTTP status codes |
| `tests/invite.test.ts` | Unit and integration tests covering `AC-01` through `AC-06` |

## Coding Standard Exceptions

| Rule ID | Scope | Reason | Approved |
| :--- | :--- | :--- | :--- |
| *(none)* | — | — | — |
