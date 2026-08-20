import path from "path";
import { DatabaseSync } from "node:sqlite";
// ------------------------------------------------------------------
// SQLite adapter
// ------------------------------------------------------------------
const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS checkpoints (
    session_id    TEXT    NOT NULL,
    step_number   INTEGER NOT NULL,
    timestamp     TEXT    NOT NULL,
    status        TEXT    NOT NULL,
    agent_state   TEXT    NOT NULL,
    conversation  TEXT    NOT NULL,
    last_output   TEXT    NOT NULL,
    PRIMARY KEY (session_id, step_number)
  )
`;
function rowToCheckpoint(row) {
    return {
        sessionId: row.session_id,
        stepNumber: row.step_number,
        timestamp: row.timestamp,
        status: row.status,
        agentState: JSON.parse(row.agent_state),
        conversationHistory: JSON.parse(row.conversation),
        lastOutput: row.last_output,
    };
}
export function createSQLiteStorage(dbPath) {
    // Default: write recoverpoint.db at process.cwd() (= apps/web when running next dev)
    const resolvedPath = dbPath ?? path.join(process.cwd(), "recoverpoint.db");
    const db = new DatabaseSync(resolvedPath);
    db.exec(CREATE_TABLE_SQL);
    const insert = db.prepare(`
    INSERT OR REPLACE INTO checkpoints
      (session_id, step_number, timestamp, status, agent_state, conversation, last_output)
    VALUES
      (@sessionId, @stepNumber, @timestamp, @status, @agentState, @conversation, @lastOutput)
  `);
    insert.setAllowBareNamedParameters(true);
    const selectAll = db.prepare("SELECT * FROM checkpoints WHERE session_id = ? ORDER BY step_number ASC");
    const selectLatest = db.prepare("SELECT * FROM checkpoints WHERE session_id = ? ORDER BY step_number DESC LIMIT 1");
    const deleteBySession = db.prepare("DELETE FROM checkpoints WHERE session_id = ?");
    const selectSessions = db.prepare(`
    SELECT 
      session_id,
      COUNT(*) as count,
      MAX(timestamp) as last_updated,
      (SELECT status FROM checkpoints c2 WHERE c2.session_id = c1.session_id ORDER BY step_number DESC LIMIT 1) as last_status
    FROM checkpoints c1
    GROUP BY session_id
    ORDER BY last_updated DESC
  `);
    return {
        save(checkpoint) {
            insert.run({
                sessionId: checkpoint.sessionId,
                stepNumber: checkpoint.stepNumber,
                timestamp: checkpoint.timestamp,
                status: checkpoint.status,
                agentState: JSON.stringify(checkpoint.agentState),
                conversation: JSON.stringify(checkpoint.conversationHistory),
                lastOutput: checkpoint.lastOutput,
            });
        },
        getAll(sessionId) {
            return selectAll.all(sessionId).map(rowToCheckpoint);
        },
        getLatest(sessionId) {
            const row = selectLatest.get(sessionId);
            return row ? rowToCheckpoint(row) : null;
        },
        deleteSession(sessionId) {
            deleteBySession.run(sessionId);
        },
        listSessions() {
            const rows = selectSessions.all();
            return rows.map((r) => ({
                sessionId: r.session_id,
                count: Number(r.count),
                lastUpdated: r.last_updated,
                lastStatus: r.last_status,
            }));
        },
    };
}
//# sourceMappingURL=storage.js.map