// Source of truth for all checkpoint shapes.
// If this changes, propagate to storage.ts, checkpoint.ts, and the API routes.

export interface Message {
  role: "user" | "assistant" | "system" | "tool";
  content: string;
}

export interface AgentCheckpoint {
  sessionId: string;
  stepNumber: number;
  timestamp: string; // ISO 8601
  status: "in_progress" | "completed" | "crashed";
  agentState: {
    currentTask: string;
    memory: Record<string, unknown>;
    toolsCalled: string[];
  };
  conversationHistory: Message[];
  lastOutput: string;
}
