import type { AgentCheckpoint } from "./types.js";
export interface Storage {
    save(checkpoint: AgentCheckpoint): void;
    getAll(sessionId: string): AgentCheckpoint[];
    getLatest(sessionId: string): AgentCheckpoint | null;
    deleteSession?(sessionId: string): void;
    listSessions?(): Array<{
        sessionId: string;
        count: number;
        lastUpdated: string;
        lastStatus: string;
    }>;
}
export declare function createSQLiteStorage(dbPath?: string): Storage;
//# sourceMappingURL=storage.d.ts.map