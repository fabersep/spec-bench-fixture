import type { AuditEntry } from "./types.ts";

export class AuditLog {
  #entries: AuditEntry[] = [];

  record(entry: AuditEntry): void {
    this.#entries.push({ ...entry });
  }

  list(): AuditEntry[] {
    return this.#entries.map((entry) => ({ ...entry }));
  }
}
