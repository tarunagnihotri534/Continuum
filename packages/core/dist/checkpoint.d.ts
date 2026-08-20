import type { AgentCheckpoint } from "./types.js";
import type { Storage } from "./storage.js";
/** Override the default SQLite storage (useful for testing). */
export declare function setStorage(storage: Storage): void;
export declare function saveCheckpoint(checkpoint: AgentCheckpoint): Promise<void>;
export declare function getCheckpoints(sessionId: string): Promise<AgentCheckpoint[]>;
export declare function deleteCheckpoints(sessionId: string): Promise<void>;
export declare function listAllSessions(): Promise<Array<{
    sessionId: string;
    count: number;
    lastUpdated: string;
    lastStatus: string;
}>>;
export declare function getLatestCheckpoint(sessionId: string): Promise<AgentCheckpoint | null>;
export declare function resumeFrom(sessionId: string, stepNumber: number): Promise<AgentCheckpoint>;
/**
 * Wrap a single agent step with automatic checkpointing.
 * - Saves a checkpoint with status "completed" on success.
 * - Saves a checkpoint with status "crashed" on error, then rethrows.
 */
export declare function withCheckpoint<T>(fn: () => Promise<T>, ctx: {
    sessionId: string;
    stepNumber: number;
    /** Optional context to build the checkpoint — merged with the result */
    currentTask?: string;
    memory?: Record<string, unknown>;
    toolsCalled?: string[];
    conversationHistory?: AgentCheckpoint["conversationHistory"];
}): Promise<T>;
//# sourceMappingURL=checkpoint.d.ts.map