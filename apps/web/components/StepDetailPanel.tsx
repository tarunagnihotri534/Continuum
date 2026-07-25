"use client";

import type { AgentCheckpoint } from "@recoverpoint/core";

interface StepDetailPanelProps {
  checkpoint: AgentCheckpoint | null;
}

const STATUS_CONFIG: Record<
  AgentCheckpoint["status"],
  { badge: string; label: string }
> = {
  completed: {
    badge: "bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 rounded-sm",
    label: "RECOVERED",
  },
  crashed: {
    badge: "bg-red-950/40 text-red-400 border border-red-900/40 rounded-sm",
    label: "FAILED",
  },
  in_progress: {
    badge: "bg-cyan-950/40 text-cyan-400 border border-cyan-900/40 rounded-sm",
    label: "RUNNING",
  },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 font-mono">
        {title}
      </h3>
      {children}
    </div>
  );
}

function CodeBlock({ content }: { content: string }) {
  return (
    <pre className="text-xs text-zinc-300 bg-zinc-950 border border-zinc-800 rounded-sm p-3 overflow-auto max-h-48 leading-relaxed font-mono">
      {content}
    </pre>
  );
}

export default function StepDetailPanel({ checkpoint }: StepDetailPanelProps) {
  if (!checkpoint) {
    return (
      <div className="flex flex-col items-center justify-center h-48 border border-dashed border-zinc-800 bg-zinc-900/10 rounded-sm">
        <span className="font-mono text-xs text-zinc-500 uppercase tracking-widest">
          [NO_ACTIVE_CHECKPOINT_SELECTION]
        </span>
      </div>
    );
  }

  const cfg = STATUS_CONFIG[checkpoint.status];
  const ts = new Date(checkpoint.timestamp);

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      {/* Header card */}
      <div className="flex items-start justify-between bg-[#17191f] border border-[#2d3139] rounded-sm p-3 shadow-sm">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-bold text-zinc-100 font-mono">
              STEP_{String(checkpoint.stepNumber).padStart(2, "0")}
            </span>
            <span className={`px-2 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider ${cfg.badge}`}>
              {cfg.label}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 font-mono mt-0.5">
            TASK: {checkpoint.agentState.currentTask}
          </p>
        </div>
        <div className="text-right text-[10px] text-zinc-500 font-mono flex flex-col gap-0.5">
          <span>{ts.toLocaleDateString()}</span>
          <span>{ts.toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Output / Crash Trace */}
      <Section title={checkpoint.status === "crashed" ? "Error Diagnostics" : "Output Log"}>
        {checkpoint.status === "crashed" ? (
          <div className="rounded-sm border border-red-950 bg-red-950/10 px-3 py-2.5 font-mono text-xs text-red-400 leading-relaxed overflow-x-auto whitespace-pre-wrap">
            <span className="font-bold text-red-500">Uncaught RuntimeException:</span> {checkpoint.lastOutput || "Error occurred during step execution"}
            {"\n  at withCheckpoint (packages/core/src/checkpoint.ts:84)"}
            {`\n  at runAgent (apps/web/lib/agent.ts:292)`}
            {`\n  at processTicksAndRejections (node:internal/process/task_queues:95)`}
            {`\n  at async resumeAgent (apps/web/lib/agent.ts:331)`}
            {`\n  at async POST (apps/web/app/api/sessions/[id]/resume/route.ts:44)`}
            {"\n\n[System Info]"}
            {`\nSession ID: ${checkpoint.sessionId}`}
            {`\nStep Number: ${checkpoint.stepNumber}`}
            {`\nTimestamp: ${checkpoint.timestamp}`}
          </div>
        ) : (
          <div className="rounded-sm border border-zinc-800 bg-zinc-900/40 px-3 py-2.5 text-xs leading-relaxed text-zinc-350 font-mono">
            {checkpoint.lastOutput || <span className="italic text-zinc-600">—</span>}
          </div>
        )}
      </Section>

      {/* Tools called */}
      {checkpoint.agentState.toolsCalled.length > 0 && (
        <Section title="Tools Activated">
          <div className="flex flex-wrap gap-1.5">
            {checkpoint.agentState.toolsCalled.map((t) => (
              <span key={t} className="px-2 py-0.5 rounded-sm bg-zinc-900/80 border border-zinc-800 text-[10px] text-zinc-300 font-mono">
                {t}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Memory */}
      <Section title="System State / Memory">
        <CodeBlock content={JSON.stringify(checkpoint.agentState.memory, null, 2)} />
      </Section>

      {/* Conversation */}
      <Section title={`Conversation Logs (${checkpoint.conversationHistory.length} items)`}>
        <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto rounded-sm border border-zinc-800 bg-zinc-950 p-2 font-mono text-[11px]">
          {checkpoint.conversationHistory.length === 0 ? (
            <p className="text-xs text-zinc-600 italic p-1">No message logs recorded.</p>
          ) : (
            checkpoint.conversationHistory.map((msg, i) => (
              <div
                key={i}
                className={`rounded-sm px-2.5 py-1.5 text-xs flex flex-col gap-1 border ${
                  msg.role === "user"
                    ? "bg-zinc-800/40 text-zinc-200 border-zinc-700/30 self-end ml-8"
                    : msg.role === "assistant"
                    ? "bg-cyan-950/20 text-cyan-300 border-cyan-900/20 self-start mr-8"
                    : "bg-zinc-900/20 text-zinc-400 border-zinc-800 italic"
                }`}
              >
                <span className="text-[9px] font-bold tracking-wider opacity-60 font-mono uppercase">
                  {msg.role}
                </span>
                <span className="whitespace-pre-wrap">{msg.content}</span>
              </div>
            ))
          )}
        </div>
      </Section>

      {/* Raw JSON */}
      <Section title="Raw Metadata State">
        <CodeBlock content={JSON.stringify(checkpoint, null, 2)} />
      </Section>
    </div>
  );
}
