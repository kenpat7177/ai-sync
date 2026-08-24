export interface SyncRecord {
  key: string;
  value: unknown;
  revision: number;
  updatedAt: string;
}

/**
 * In-memory key/value store with monotonic per-key revisions. This is a
 * deliberately simple starting point; swap the backing map for a database or
 * durable log as the project grows.
 */
export class SyncStore {
  private readonly records = new Map<string, SyncRecord>();

  set(key: string, value: unknown): SyncRecord {
    const previous = this.records.get(key);
    const record: SyncRecord = {
      key,
      value,
      revision: (previous?.revision ?? 0) + 1,
      updatedAt: new Date().toISOString(),
    };
    this.records.set(key, record);
    return record;
  }

  get(key: string): SyncRecord | undefined {
    return this.records.get(key);
  }

  list(): SyncRecord[] {
    return [...this.records.values()].sort((a, b) => a.key.localeCompare(b.key));
  }

  delete(key: string): boolean {
    return this.records.delete(key);
  }
}
