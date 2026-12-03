import { timingSafeEqual } from "node:crypto";
import type { Invite } from "./types.ts";

function tokensMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export class InviteStore {
  #byId = new Map<string, Invite>();

  save(invite: Invite): void {
    this.#byId.set(invite.id, { ...invite });
  }

  findById(id: string): Invite | undefined {
    const found = this.#byId.get(id);
    return found ? { ...found } : undefined;
  }

  findByToken(token: string): Invite | undefined {
    for (const invite of this.#byId.values()) {
      if (tokensMatch(invite.token, token)) {
        return { ...invite };
      }
    }
    return undefined;
  }

  listByOrg(orgId: string): Invite[] {
    const result: Invite[] = [];
    for (const invite of this.#byId.values()) {
      if (invite.orgId === orgId) {
        result.push({ ...invite });
      }
    }
    return result;
  }
}
