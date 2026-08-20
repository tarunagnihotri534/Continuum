"use client";

import { useState } from "react";
import type { AgentCheckpoint } from "@recoverpoint/core";
import { Icons } from "./Icons";

interface Savings {
  stepsSkipped: number;
  estimatedTimeSavedMs: number;
  estimatedTokensSaved: number;
  dollarsSaved?: string;
}

interface DemoControlsProps {
  sessionId: string;
  onCheckpointsUpdated: (checkpoints: AgentCheckpoint[]) => void;
  checkpoints: AgentCheckpoint[];
  onClearSession?: () => void;
}

const PRESET_TASKS = [
  { label: "Financial Audit", prompt: "Analyse Q3 sales data, identify revenue variance anomalies, and produce a summary report" },
  { label: "Security Audit", prompt: "Audit repository dependencies for CVE vulnerabilities and output a security patch report" },
  { label: "DB Migration", prompt: "Migrate legacy SQL tables to distributed sharded schema and verify data integrity" },
  { label: "Research Synthesis", prompt: "Synthesize latest benchmark results across 5 LLM agent architectures and produce comparison matrix" },
];

async function safeJson<T>(res: Response): Promise<T | null> {
  if (!res.ok && res.status === 0) return null;
  const text = await res.text();
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function fetchCheckpoints(sessionId: string): Promise<AgentCheckpoint[]> {
  try {
    const res = await fetch(`/api/sessions/${sessionId}/checkpoints`);
    const data = await safeJson<{ checkpoints?: AgentCheckpoint[] }>(res);
    return data?.checkpoints ?? [];
  } catch {
    return [];
  }
}

export default function DemoControls({
  sessionId,
  onCheckpointsUpdated,
  checkpoints,
  onClearSession,
}: DemoControlsProps) {
  const [task, setTask] = useState(PRESET_TASKS[0].prompt);
  const [crashAtStep, setCrashAtStep] = useState(3);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState<"run" | "crash" | "resume" | "step" | null>(null);
  const [savings, setSavings] = useState<Savings | null>(null);
  const [status, setStatus] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);

  const hasCrashed = checkpoints.some((c) => c.status === "crashed");
  const lastStepNumber = checkpoints.length > 0 ? checkpoints[checkpoints.length - 1].stepNumber : 0;
  const isComplete = lastStepNumber === 7 && checkpoints[checkpoints.length - 1]?.status === "completed";

  async function refresh() {
    const cps = await fetchCheckpoints(sessionId);
    onCheckpointsUpdated(cps);
  }

  async function handleRun() {
    setLoading("run");
    setSavings(null);
    setStatus({ type: "info", msg: "Executing agent pipeline across 7 stages..." });

    try {
      await fetch(`/api/sessions/${sessionId}/checkpoints`, { method: "DELETE" });
      onCheckpointsUpdated([]);

      for (let s = 1; s <= 7; s++) {
        const res = await fetch(`/api/sessions/${sessionId}/step`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ task, step: s }),
        });
        const data = await safeJson<{ status?: string }>(res);
        await refresh();

        if (data?.status === "crashed") {
          setStatus({ type: "error", msg: `Execution halted at Step ${s}. State saved in SQLite.` });
          return;
        }
      }

      setStatus({ type: "success", msg: "All 7 pipeline stages executed successfully." });
    } catch (e) {
      setStatus({ type: "error", msg: `Error: ${String(e)}` });
    } finally {
      await refresh();
      setLoading(null);
    }
  }

  async function handleCrash() {
    setLoading("crash");
    setSavings(null);
    setStatus({ type: "info", msg: `Simulating runtime failure at Step ${crashAtStep}...` });

    try {
      await fetch(`/api/sessions/${sessionId}/checkpoints`, { method: "DELETE" });
      onCheckpointsUpdated([]);

      for (let s = 1; s <= crashAtStep; s++) {
        const isTarget = s === crashAtStep;
        await fetch(`/api/sessions/${sessionId}/step`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ task, step: s, crashAtStep: isTarget ? crashAtStep : undefined }),
        });
        await refresh();

        if (isTarget) {
          setStatus({
            type: "error",
            msg: `Agent crashed at Step ${crashAtStep}. Steps 1–${Math.max(1, crashAtStep - 1)} are safe in SQLite. Click "Resume Checkpoint" to recover!`,
          });
          return;
        }
      }
    } catch (e) {
      setStatus({ type: "error", msg: `Simulation error: ${String(e)}` });
    } finally {
      await refresh();
      setLoading(null);
    }
  }

  async function handleResume() {
    setLoading("resume");
    setStatus({ type: "info", msg: "Restoring state from SQLite checkpoint..." });

    try {
      const res = await fetch(`/api/sessions/${sessionId}/resume`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task }),
      });
      const data = await safeJson<{ resumedFromStep?: number; savings?: Savings; error?: string }>(res);

      if (!data || data.error) {
        setStatus({ type: "error", msg: `Resume error: ${data?.error ?? "No checkpoint found."}` });
      } else {
        const resumedStep = data.resumedFromStep ?? 1;
        const lastHealthy = Math.max(1, resumedStep - 1);
        setSavings(data.savings ?? null);
        setStatus({
          type: "success",
          msg: `Resumed from Checkpoint #${lastHealthy}. Bypassed earlier steps and completed execution.`,
        });
      }
    } catch (e) {
      setStatus({ type: "error", msg: `Resume error: ${String(e)}` });
    } finally {
      await refresh();
      setLoading(null);
    }
  }

  async function handleStepNext() {
    const nextStep = lastStepNumber >= 7 ? 1 : lastStepNumber + 1;
    setLoading("step");

    try {
      if (nextStep === 1 && lastStepNumber === 7) {
        await fetch(`/api/sessions/${sessionId}/checkpoints`, { method: "DELETE" });
        onCheckpointsUpdated([]);
      }

      await fetch(`/api/sessions/${sessionId}/step`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, step: nextStep }),
      });
    } catch (e) {
      setStatus({ type: "error", msg: `Step error: ${String(e)}` });
    } finally {
      await refresh();
      setLoading(null);
    }
  }

  async function handleClear() {
    try {
      await fetch(`/api/sessions/${sessionId}/checkpoints`, { method: "DELETE" });
      onCheckpointsUpdated([]);
      setSavings(null);
      setStatus(null);
      if (onClearSession) onClearSession();
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="bg-[#101216] border border-zinc-800/80 rounded-xl p-5 space-y-4">
      {/* Top task selector & input */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-zinc-200">Task Objective</label>
          {/* Presets */}
          <div className="flex items-center gap-1.5">
            {PRESET_TASKS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => setTask(preset.prompt)}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
                  task === preset.prompt
                    ? "bg-zinc-700 text-zinc-100 font-semibold"
                    : "bg-zinc-800/60 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={2}
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Enter objective for the agent..."
          className="w-full resize-none bg-[#0a0b0e] border border-zinc-800 rounded-lg p-3 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition font-mono leading-relaxed"
        />
      </div>

      {/* Main 3 Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          onClick={handleRun}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-sm disabled:opacity-40"
        >
          {loading === "run" ? (
            <Icons.RefreshCw size={13} className="animate-spin" />
          ) : (
            <Icons.Play size={13} className="fill-current" />
          )}
          <span>Run Pipeline</span>
        </button>

        <button
          onClick={handleCrash}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 font-semibold text-xs transition disabled:opacity-40"
        >
          {loading === "crash" ? (
            <Icons.RefreshCw size={13} className="animate-spin" />
          ) : (
            <Icons.AlertTriangle size={13} />
          )}
          <span>Simulate Crash (Step {crashAtStep})</span>
        </button>

        <button
          onClick={handleResume}
          disabled={loading !== null || (!hasCrashed && !isComplete && checkpoints.length === 0)}
          className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-xs transition shadow-sm ${
            hasCrashed
              ? "bg-cyan-600 hover:bg-cyan-500 text-white animate-pulse"
              : "bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 disabled:opacity-30 disabled:cursor-not-allowed"
          }`}
        >
          {loading === "resume" ? (
            <Icons.RefreshCw size={13} className="animate-spin" />
          ) : (
            <Icons.RotateCcw size={13} />
          )}
          <span>Resume Checkpoint</span>
        </button>
      </div>

      {/* Status alert & Recovery savings */}
      {status && (
        <div
          className={`p-3 rounded-lg border text-xs font-mono leading-relaxed flex items-center justify-between ${
            status.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : status.type === "error"
              ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
              : "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
          }`}
        >
          <span>{status.msg}</span>
          {savings && (
            <span className="font-bold text-emerald-400 flex items-center gap-2 font-sans text-xs flex-shrink-0 ml-3">
              ⚡ {savings.stepsSkipped} steps skipped ({savings.estimatedTokensSaved} tok saved)
            </span>
          )}
        </div>
      )}

      {/* Expandable Advanced Options */}
      <div className="pt-1 border-t border-zinc-800/60 flex items-center justify-between text-xs">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-zinc-400 hover:text-zinc-200 transition flex items-center gap-1.5 text-xs font-medium"
        >
          <Icons.Sliders size={12} />
          <span>{showAdvanced ? "Hide Advanced Settings" : "Configure Simulation Parameters"}</span>
          <Icons.ChevronDown size={12} className={`transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
        </button>

        {checkpoints.length > 0 && (
          <button
            onClick={handleClear}
            className="text-zinc-500 hover:text-zinc-300 transition flex items-center gap-1 text-xs"
          >
            <Icons.Trash2 size={12} />
            <span>Clear Workspace</span>
          </button>
        )}
      </div>

      {showAdvanced && (
        <div className="p-3 rounded-lg bg-[#0a0b0e] border border-zinc-800 space-y-3 pt-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400 font-medium">Target Crash Step:</span>
            <span className="font-mono text-rose-400 font-semibold">Step {crashAtStep} of 7</span>
          </div>
          <input
            type="range"
            min={1}
            max={7}
            step={1}
            value={crashAtStep}
            onChange={(e) => setCrashAtStep(Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
          <div className="flex items-center justify-between pt-1">
            <span className="text-zinc-500 text-[11px]">Step-by-step debugger:</span>
            <button
              onClick={handleStepNext}
              disabled={loading !== null}
              className="px-3 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition flex items-center gap-1"
            >
              <Icons.StepForward size={11} />
              <span>Step Next</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
