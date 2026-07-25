export interface Message {
    role: "user" | "assistant" | "system" | "tool";
    content: string;
}
export interface AgentCheckpoint {
    sessionId: string;
    stepNumber: number;
    timestamp: string;
    status: "in_progress" | "completed" | "crashed";
    agentState: {
        currentTask: string;
        memory: Record<string, unknown>;
        toolsCalled: string[];
    };
    conversationHistory: Message[];
    lastOutput: string;
}
//# sourceMappingURL=types.d.ts.map