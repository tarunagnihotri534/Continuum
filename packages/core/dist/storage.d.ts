import type { AgentCheckpoint } from "./types.js";
export interface Storage {
    save(checkpoint: AgentCheckpoint): void;
    getAll(sessionId: string): AgentCheckpoint[];
    getLatest(sessionId: string): AgentCheckpoint | null;
}
export declare function createSQLiteStorage(dbPath?: string): Storage;
//# sourceMappingURL=storage.d.ts.map