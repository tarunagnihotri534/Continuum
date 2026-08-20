import { createSQLiteStorage } from "./storage.js";
// Module-level singleton so callers don't have to pass storage around.
// For tests or custom setups, use the lower-level functions that accept a Storage parameter.
let _storage = null;
function getStorage() {
    if (!_storage) {
        _storage = createSQLiteStorage();
    }
    return _storage;
}
/** Override the default SQLite storage (useful for testing). */
export function setStorage(storage) {
    _storage = storage;
}
// ------------------------------------------------------------------
// Public API (§5 of AGENTS.md)
// ------------------------------------------------------------------
export async function saveCheckpoint(checkpoint) {
    getStorage().save(checkpoint);
}
export async function getCheckpoints(sessionId) {
    return getStorage().getAll(sessionId);
}
export async function deleteCheckpoints(sessionId) {
    const storage = getStorage();
    if (storage.deleteSession) {
        storage.deleteSession(sessionId);
    }
}
export async function listAllSessions() {
    const storage = getStorage();
    if (storage.listSessions) {
        return storage.listSessions();
    }
    return [];
}
export async function getLatestCheckpoint(sessionId) {
    return getStorage().getLatest(sessionId);
}
export async function resumeFrom(sessionId, stepNumber) {
    const all = getStorage().getAll(sessionId);
    const target = all.find((c) => c.stepNumber === stepNumber);
    if (!target) {
        throw new Error(`No checkpoint found for session "${sessionId}" at step ${stepNumber}`);
    }
    // Mark it as in_progress so the caller knows it's being resumed
    const resumed = { ...target, status: "in_progress" };
    getStorage().save(resumed);
    return resumed;
}
/**
 * Wrap a single agent step with automatic checkpointing.
 * - Saves a checkpoint with status "completed" on success.
 * - Saves a checkpoint with status "crashed" on error, then rethrows.
 */
export async function withCheckpoint(fn, ctx) {
    const base = {
        sessionId: ctx.sessionId,
        stepNumber: ctx.stepNumber,
        timestamp: new Date().toISOString(),
        agentState: {
            currentTask: ctx.currentTask ?? "",
            memory: ctx.memory ?? {},
            toolsCalled: ctx.toolsCalled ?? [],
        },
        conversationHistory: ctx.conversationHistory ?? [],
    };
    try {
        const result = await fn();
        const checkpoint = {
            ...base,
            timestamp: new Date().toISOString(),
            status: "completed",
            lastOutput: typeof result === "string" ? result : JSON.stringify(result),
        };
        getStorage().save(checkpoint);
        return result;
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const checkpoint = {
            ...base,
            timestamp: new Date().toISOString(),
            status: "crashed",
            lastOutput: `ERROR: ${message}`,
        };
        getStorage().save(checkpoint);
        throw err;
    }
}
//# sourceMappingURL=checkpoint.js.map