"use client";

import { useState } from "react";
import type { AgentCheckpoint } from "@recoverpoint/core";
import { AGENT_STEPS } from "@/lib/steps";
import { Icons } from "./Icons";

interface StepDetailPanelProps {
  checkpoint: AgentCheckpoint | null;
  previousCheckpoint?: AgentCheckpoint | null;
  onResume?: () => void;
  isResuming?: boolean;
}

type TabType = "overview" | "diagnostics" | "memory" | "conversation";

export default function StepDetailPanel({
  checkpoint,
  onResume,
  isResuming,
}: StepDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [copied, setCopied] = useState(false);

  if (!checkpoint) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-zinc-800 bg-[#101216] rounded-xl text-center">
        <div className="w-10 h-10 rounded-lg bg-zinc-800/80 border border-zinc-700/50 flex items-center justify-center text-zinc-400 mb-3">
          <Icons.Terminal size={16} />
        </div>
        <h3 className="text-sm font-semibold text-zinc-200 tracking-tight mb-1">
          No stage selected
        </h3>
        <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
          Click any step node in the pipeline tracker above to view its output, memory state, and tool activations.
        </p>
      </div>
    );
  }

  const isCrashed = checkpoint.status === "crashed";
  const meta = AGENT_STEPS[checkpoint.stepNumber - 1];
  const date = new Date(checkpoint.timestamp);

  function handleCopyJSON() {
    navigator.clipboard.writeText(JSON.stringify(checkpoint, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const currentMemory = checkpoint.agentState?.memory || {};

  return (
    <div className="bg-[#101216] border border-zinc-800/80 rounded-xl overflow-hidden select-none">
      {/* Header bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800/80 bg-[#13161c]">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-7 h-7 rounded-md bg-zinc-800 border border-zinc-700/60 font-mono font-semibold text-xs text-zinc-200">
            0{checkpoint.stepNumber}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-semibold text-zinc-100">
                {meta?.name || `Step ${checkpoint.stepNumber}`}
              </h3>
              <span
                className={`px-2 py-0.2 text-[10px] font-medium rounded ${
                  isCrashed
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                    : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                }`}
              >
                {isCrashed ? "Crashed" : "Completed"}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-mono mt-0.5">
              Tool: <span className="text-zinc-300">{meta?.tool || "internal"}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-500 font-mono">{date.toLocaleTimeString()}</span>
          <button
            onClick={handleCopyJSON}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs transition border border-zinc-700/50"
          >
            {copied ? <Icons.Check size={12} className="text-emerald-400" /> : <Icons.Copy size={12} />}
            <span>{copied ? "Copied" : "Copy Snapshot"}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 px-5 border-b border-zinc-800/80 bg-[#0d0e12]">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-3 py-2 text-xs font-medium transition border-b-2 -mb-px flex items-center gap-1.5 ${
            activeTab === "overview"
              ? "border-zinc-200 text-zinc-100"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Icons.FileText size={13} />
          <span>Output Stream</span>
        </button>

        {isCrashed && (
          <button
            onClick={() => setActiveTab("diagnostics")}
            className={`px-3 py-2 text-xs font-medium transition border-b-2 -mb-px flex items-center gap-1.5 ${
              activeTab === "diagnostics"
                ? "border-rose-400 text-rose-400"
                : "border-transparent text-rose-400/80 hover:text-rose-300"
            }`}
          >
            <Icons.AlertTriangle size={13} />
            <span>Diagnostics</span>
          </button>
        )}

        <button
          onClick={() => setActiveTab("memory")}
          className={`px-3 py-2 text-xs font-medium transition border-b-2 -mb-px flex items-center gap-1.5 ${
            activeTab === "memory"
              ? "border-zinc-200 text-zinc-100"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Icons.Database size={13} />
          <span>State &amp; Memory</span>
        </button>

        <button
          onClick={() => setActiveTab("conversation")}
          className={`px-3 py-2 text-xs font-medium transition border-b-2 -mb-px flex items-center gap-1.5 ${
            activeTab === "conversation"
              ? "border-zinc-200 text-zinc-100"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Icons.MessageSquare size={13} />
          <span>Messages ({checkpoint.conversationHistory.length})</span>
        </button>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4 text-xs">
        {/* Crash alert banner */}
        {isCrashed && (
          <div className="p-3.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Icons.AlertTriangle size={16} className="text-rose-400 flex-shrink-0" />
              <div>
                <div className="font-semibold text-rose-300 text-xs">
                  Agent execution failed at Step {checkpoint.stepNumber}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  Checkpoints 1 through {Math.max(1, checkpoint.stepNumber - 1)} are safe in SQLite storage.
                </div>
              </div>
            </div>
            {onResume && (
              <button
                onClick={onResume}
                disabled={isResuming}
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition shadow-sm disabled:opacity-40"
              >
                <Icons.RotateCcw size={13} />
                <span>{isResuming ? "Resuming..." : "Resume Checkpoint"}</span>
              </button>
            )}
          </div>
        )}

        {/* Tab 1: Overview */}
        {activeTab === "overview" && (
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-[#0a0b0e] border border-zinc-800/80 font-mono text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap">
              {checkpoint.lastOutput || <span className="text-zinc-600 italic">No output recorded.</span>}
            </div>
          </div>
        )}

        {/* Tab 2: Diagnostics */}
        {activeTab === "diagnostics" && (
          <div className="space-y-3">
            <div className="p-4 rounded-lg border border-rose-500/30 bg-[#12080a] text-rose-300 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-400">
                <Icons.AlertTriangle size={14} />
                <span>Exception &amp; Failure Vector</span>
              </div>
              <pre className="p-3 rounded bg-[#090305] border border-rose-950/60 font-mono text-[11px] text-rose-400 leading-relaxed overflow-x-auto whitespace-pre-wrap">
                {checkpoint.lastOutput || "Runtime exception during step execution."}
              </pre>
            </div>
          </div>
        )}

        {/* Tab 3: Memory */}
        {activeTab === "memory" && (
          <div className="rounded-lg bg-[#0a0b0e] border border-zinc-800/80 overflow-hidden font-mono">
            <div className="px-3.5 py-2 border-b border-zinc-800/80 bg-[#13161c] flex items-center justify-between text-[11px] text-zinc-400">
              <span>agent_state.memory</span>
              <span>{Object.keys(currentMemory).length} entries</span>
            </div>
            <pre className="p-4 text-[11px] text-zinc-300 leading-relaxed overflow-x-auto max-h-72">
              {JSON.stringify(currentMemory, null, 2)}
            </pre>
          </div>
        )}

        {/* Tab 4: Conversation */}
        {activeTab === "conversation" && (
          <div className="space-y-2">
            {checkpoint.conversationHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-zinc-900 border-zinc-800 text-zinc-200"
                    : "bg-cyan-950/20 border-cyan-900/30 text-cyan-200"
                }`}
              >
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1 font-semibold">
                  {msg.role === "user" ? "User Prompt" : "Agent Response"}
                </div>
                <div className="whitespace-pre-wrap font-mono text-[11px]">{msg.content}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
