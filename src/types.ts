export type InviteStatus = "pending" | "accepted" | "revoked";

export interface Invite {
  id: string;
  orgId: string;
  email: string;
  token: string;
  status: InviteStatus;
  createdAt: number;
  expiresAt: number;
}

export type AuditAction = "create" | "accept" | "revoke" | "bulk_revoke" | "refresh";

export interface AuditEntry {
  action: AuditAction;
  actorId: string;
  inviteId: string;
  timestamp: number;
  detail?: string;
}

export class ServiceError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ServiceError";
    this.status = status;
    this.code = code;
  }
}
