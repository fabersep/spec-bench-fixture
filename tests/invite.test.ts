import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { purgePendingOrgInvites } from "../src/adminActions.ts";
import { AuditLog } from "../src/auditLog.ts";
import { InviteHttpHandler } from "../src/httpHandler.ts";
import { InviteService } from "../src/inviteService.ts";
import { InviteStore } from "../src/store.ts";
import { ServiceError } from "../src/types.ts";

function setup(initialTime = 1_700_000_000_000) {
  let currentTime = initialTime;
  const store = new InviteStore();
  const auditLog = new AuditLog();
  const service = new InviteService(store, auditLog, () => currentTime);
  const handler = new InviteHttpHandler(service);
  return {
    store,
    auditLog,
    service,
    handler,
    advance(ms: number) {
      currentTime += ms;
    },
  };
}

describe("Team Invites Service", () => {
  it("AC-01: creates a pending invite with a 48-char hex token and records an audit entry", () => {
    const { service, auditLog } = setup();
    const invite = service.createInvite({
      orgId: "org-1",
      email: "Alice@Example.com",
      actorId: "admin-1",
    });

    assert.equal(invite.status, "pending");
    assert.equal(invite.email, "alice@example.com");
    assert.match(invite.token, /^[0-9a-f]{48}$/);

    const logs = auditLog.list();
    assert.equal(logs.length, 1);
    assert.equal(logs[0].action, "create");
    assert.equal(logs[0].actorId, "admin-1");
    assert.equal(logs[0].inviteId, invite.id);
    assert.ok(!JSON.stringify(logs).includes(invite.token));
  });

  it("AC-02: accepts a valid pending invite before expiration", () => {
    const { service, auditLog } = setup();
    const invite = service.createInvite({
      orgId: "org-1",
      email: "bob@example.com",
      actorId: "admin-1",
      ttlMs: 10_000,
    });

    const accepted = service.acceptInvite(invite.token, "user-bob");
    assert.equal(accepted.status, "accepted");
    assert.equal(auditLog.list().at(-1)?.action, "accept");
  });

  it("AC-03: rejects expired invites at exact boundary now === expiresAt with HTTP 410", () => {
    const { service, handler, advance } = setup();
    const invite = service.createInvite({
      orgId: "org-1",
      email: "carol@example.com",
      actorId: "admin-1",
      ttlMs: 5_000,
    });

    advance(5_000);
    const res = handler.handleAccept({ token: invite.token, actorId: "user-carol" });
    assert.equal(res.status, 410);
    assert.equal(res.body.code, "INVITE_EXPIRED");
  });

  it("AC-04 & AC-05: revokes pending invites and rejects revoking accepted invites", () => {
    const { service, auditLog } = setup();
    const pending = service.createInvite({
      orgId: "org-1",
      email: "dave@example.com",
      actorId: "admin-1",
    });
    const accepted = service.createInvite({
      orgId: "org-1",
      email: "erin@example.com",
      actorId: "admin-1",
    });
    service.acceptInvite(accepted.token, "user-erin");

    const revoked = service.revokeInvite(pending.id, "admin-2");
    assert.equal(revoked.status, "revoked");
    assert.equal(auditLog.list().at(-1)?.action, "revoke");

    assert.throws(
      () => service.revokeInvite(accepted.id, "admin-2"),
      (err: unknown) => err instanceof ServiceError && err.status === 409 && err.code === "INVITE_ALREADY_ACCEPTED",
    );
  });

  it("purges only pending invites for an organization via adminActions", () => {
    const { service } = setup();
    const i1 = service.createInvite({ orgId: "org-1", email: "a@example.com", actorId: "admin-1" });
    const i2 = service.createInvite({ orgId: "org-1", email: "b@example.com", actorId: "admin-1" });
    service.acceptInvite(i2.token, "user-b");

    const count = purgePendingOrgInvites(service, "org-1", "admin-9");
    assert.equal(count, 1);
    assert.equal(service.listOrgInvites("org-1").find((i) => i.id === i1.id)?.status, "revoked");
    assert.equal(service.listOrgInvites("org-1").find((i) => i.id === i2.id)?.status, "accepted");
  });

  it("summarizes organization invite counts by status", () => {
    const { service } = setup();
    const a = service.createInvite({ orgId: "org-2", email: "a@example.com", actorId: "admin-1" });
    const b = service.createInvite({ orgId: "org-2", email: "b@example.com", actorId: "admin-1" });
    service.createInvite({ orgId: "org-2", email: "c@example.com", actorId: "admin-1" });
    service.acceptInvite(a.token, "user-a");
    service.revokeInvite(b.id, "admin-1");

    assert.deepEqual(service.getOrgInviteSummary("org-2"), {
      pending: 1,
      accepted: 1,
      revoked: 1,
      total: 3,
    });
  });
});
