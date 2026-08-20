// @recoverpoint/core public surface — keep stable
export type { AgentCheckpoint, Message } from "./types.js";
export type { Storage } from "./storage.js";
export { createSQLiteStorage } from "./storage.js";
export {
  saveCheckpoint,
  getCheckpoints,
  deleteCheckpoints,
  listAllSessions,
  getLatestCheckpoint,
  resumeFrom,
  withCheckpoint,
  setStorage,
} from "./checkpoint.js";
