import { randomBytes, randomUUID } from "node:crypto";
import type { AuditLog } from "./auditLog.ts";
import type { InviteStore } from "./store.ts";
import { ServiceError, type Invite } from "./types.ts";

const DEFAULT_TTL_MS = 72 * 60 * 60 * 1000;

export interface CreateInviteInput {
  orgId: string;
  email: string;
  actorId: string;
  ttlMs?: number;
}

export class InviteService {
  #store: InviteStore;
  #auditLog: AuditLog;
  #now: () => number;

  constructor(store: InviteStore, auditLog: AuditLog, now: () => number = () => Date.now()) {
    this.#store = store;
    this.#auditLog = auditLog;
    this.#now = now;
  }

  createInvite(input: CreateInviteInput): Invite {
    const email = input.email.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      throw new ServiceError(400, "INVALID_EMAIL", "A valid email address is required.");
    }

    const now = this.#now();
    const ttlMs = input.ttlMs ?? DEFAULT_TTL_MS;
    if (ttlMs <= 0) {
      throw new ServiceError(400, "INVALID_TTL", "Invite TTL must be positive.");
    }

    const invite: Invite = {
      id: randomUUID(),
      orgId: input.orgId,
      email,
      token: randomBytes(24).toString("hex"),
      status: "pending",
      createdAt: now,
      expiresAt: now + ttlMs,
    };

    this.#store.save(invite);
    this.#auditLog.record({
      action: "create",
      actorId: input.actorId,
      inviteId: invite.id,
      timestamp: now,
    });
    return invite;
  }

  acceptInvite(token: string, actorId: string): Invite {
    const invite = this.#store.findByToken(token);
    if (!invite) {
      throw new ServiceError(404, "INVITE_NOT_FOUND", "Invitation not found.");
    }
    if (invite.status !== "pending") {
      throw new ServiceError(409, "INVITE_NOT_PENDING", `Invitation is already ${invite.status}.`);
    }

    const now = this.#now();
    if (now >= invite.expiresAt) {
      throw new ServiceError(410, "INVITE_EXPIRED", "Invitation has expired.");
    }

    const updated: Invite = { ...invite, status: "accepted" };
    this.#store.save(updated);
    this.#auditLog.record({
      action: "accept",
      actorId,
      inviteId: updated.id,
      timestamp: now,
    });
    return updated;
  }

  revokeInvite(inviteId: string, actorId: string = "system"): Invite {
    const invite = this.#store.findById(inviteId);
    if (!invite) {
      throw new ServiceError(404, "INVITE_NOT_FOUND", "Invitation not found.");
    }
    if (invite.status === "accepted") {
      throw new ServiceError(409, "INVITE_ALREADY_ACCEPTED", "Accepted invitations cannot be revoked.");
    }
    if (invite.status === "revoked") {
      return invite;
    }

    const updated: Invite = { ...invite, status: "revoked" };
    this.#store.save(updated);
    this.#auditLog.record({
      action: "revoke",
      actorId,
      inviteId: updated.id,
      timestamp: this.#now(),
    });
    return updated;
  }

  listOrgInvites(orgId: string): Invite[] {
    return this.#store.listByOrg(orgId);
  }

  getOrgInviteSummary(orgId: string): { pending: number; accepted: number; revoked: number; total: number } {
    const invites = this.#store.listByOrg(orgId);
    const summary = { pending: 0, accepted: 0, revoked: 0, total: invites.length };
    for (const invite of invites) {
      summary[invite.status] += 1;
    }
    return summary;
  }
}
