import type { InviteService } from "./inviteService.ts";
import { ServiceError } from "./types.ts";

export interface HttpResponse {
  status: number;
  body: Record<string, unknown>;
}

export class InviteHttpHandler {
  #service: InviteService;

  constructor(service: InviteService) {
    this.#service = service;
  }

  handleCreate(payload: { orgId: string; email: string; actorId: string; ttlMs?: number }): HttpResponse {
    return this.#wrap(201, () => ({ invite: this.#service.createInvite(payload) }));
  }

  handleAccept(payload: { token: string; actorId: string }): HttpResponse {
    return this.#wrap(200, () => ({ invite: this.#service.acceptInvite(payload.token, payload.actorId) }));
  }

  handleRevoke(payload: { inviteId: string; actorId: string }): HttpResponse {
    return this.#wrap(200, () => ({ invite: this.#service.revokeInvite(payload.inviteId, payload.actorId) }));
  }

  handleBulkRevoke(payload: { orgId: string; actorId: string }): HttpResponse {
    return this.#wrap(200, () => ({
      revokedCount: this.#service.bulkRevokeOrgInvites(payload.orgId, payload.actorId),
    }));
  }

  #wrap(successStatus: number, fn: () => Record<string, unknown>): HttpResponse {
    try {
      return { status: successStatus, body: fn() };
    } catch (error) {
      if (error instanceof ServiceError) {
        return {
          status: error.status,
          body: { code: error.code, message: error.message },
        };
      }
      return {
        status: 500,
        body: { code: "INTERNAL_ERROR", message: "Unexpected server error." },
      };
    }
  }
}
