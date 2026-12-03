import type { InviteService } from "./inviteService.ts";

export function purgePendingOrgInvites(
  service: InviteService,
  orgId: string,
  actorId: string,
): number {
  const invites = service.listOrgInvites(orgId);
  let revokedCount = 0;
  for (const invite of invites) {
    if (invite.status === "pending") {
      service.revokeInvite(invite.id, actorId);
      revokedCount += 1;
    }
  }
  return revokedCount;
}
