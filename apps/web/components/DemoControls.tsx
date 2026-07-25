"use client";

import { useState } from "react";
import type { AgentCheckpoint } from "@recoverpoint/core";

interface Savings {
  stepsSkipped: number;
  estimatedTimeSavedMs: number;
  estimatedTokensSaved: number;
}

interface DemoControlsProps {
  sessionId: string;
  onCheckpointsUpdated: (checkpoints: AgentCheckpoint[]) => void;
}

async function safeJson<T>(res: Response): Promise<T | null> {
  if (!res.ok && res.status === 0) return null;
  const text = await res.text();
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    console.error("Failed to parse JSON response:", text.slice(0, 200));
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

export default function DemoControls({ sessionId, onCheckpointsUpdated }: DemoControlsProps) {
  const [task, setTask] = useState("Analyse Q3 sales data and produce a summary report");
  const [crashAtStep, setCrashAtStep] = useState(3);
  const [loading, setLoading] = useState<"run" | "crash" | "resume" | null>(null);
  const [savings, setSavings] = useState<Savings | null>(null);
  const [status, setStatus] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);

  async function refresh() {
    const cps = await fetchCheckpoints(sessionId);
    onCheckpointsUpdated(cps);
  }

  async function handleRun() {
    setLoading("run"); setSavings(null); setStatus(null);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/checkpoints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task }),
      });
      const data = await safeJson<{ crashed?: boolean; message?: string }>(res);
      if (data?.crashed) {
        setStatus({ type: "error", msg: `EXECUTION_HALTED: Simulated crash at step ${crashAtStep}. ${data.message ?? ""}` });
      } else {
        setStatus({ type: "success", msg: "Run completed: 7 steps executed successfully." });
      }
    } catch (e) {
      setStatus({ type: "error", msg: `FATAL_ERROR: ${String(e)}` });
    } finally {
      await refresh();
      setLoading(null);
    }
  }

  async function handleCrash() {
    setLoading("crash"); setSavings(null); setStatus(null);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/crash`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, crashAtStep }),
      });
      const data = await safeJson<{ crashed?: boolean; message?: string }>(res);
      if (data?.crashed) {
        setStatus({ type: "error", msg: `EXECUTION_HALTED: Simulated crash at step ${crashAtStep}.` });
      } else {
        setStatus({ type: "info", msg: "EXECUTION_COMPLETE: No crash occurred." });
      }
    } catch (e) {
      setStatus({ type: "error", msg: `FATAL_ERROR: ${String(e)}` });
    } finally {
      await refresh();
      setLoading(null);
    }
  }

  async function handleResume() {
    setLoading("resume"); setSavings(null); setStatus(null);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/resume`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task }),
      });
      const data = await safeJson<{
        resumedFromStep?: number;
        savings?: Savings;
        error?: string;
      }>(res);
      if (!data || data.error) {
        setStatus({ type: "error", msg: `RESUME_FAILED: ${data?.error ?? "Unknown details"}` });
      } else {
        const resumedStep = data.resumedFromStep ?? 1;
        const lastGood = resumedStep - 1;
        setSavings(data.savings ?? null);
        setStatus({
          type: "success",
          msg: `Restored checkpoint #${lastGood} → re-executing steps ${resumedStep}–7 with cached tool outputs`
        });
      }
    } catch (e) {
      setStatus({ type: "error", msg: `FATAL_ERROR: ${String(e)}` });
    } finally {
      await refresh();
      setLoading(null);
    }
  }

  const statusColors = {
    success: "border-emerald-900/40 bg-emerald-950/20 text-emerald-400",
    error: "border-red-900/40 bg-red-950/20 text-red-400",
    info: "border-cyan-900/40 bg-cyan-950/20 text-cyan-400",
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Task */}
      <div className="flex flex-col gap-1">
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 font-mono">
          Task Parameters
        </label>
        <textarea
          rows={3}
          value={task}
          onChange={(e) => setTask(e.target.value)}
          className="resize-none bg-zinc-950 border border-zinc-800 rounded-sm px-2.5 py-2 text-xs text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-cyan-500 transition font-mono"
        />
      </div>

      {/* Crash step */}
      <div className="flex flex-col gap-1">
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 font-mono">
          Simulated Failure Index
        </label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={1} max={7} step={1}
            value={crashAtStep}
            onChange={(e) => setCrashAtStep(Number(e.target.value))}
            className="flex-1 accent-cyan-500"
          />
          <span className="w-8 text-center text-xs font-bold text-red-400 font-mono">
            {crashAtStep}
          </span>
        </div>
        <p className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider">Step {crashAtStep} / 7 error inject flag enabled</p>
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-2">
        <button
          onClick={handleRun}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2 w-full py-2 border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-zinc-200 transition-all rounded-sm font-mono"
        >
          {loading === "run" ? (
            <><Spinner /> RUNNING_AGENT...</>
          ) : (
            <>RUN_AGENT (ALL_STEPS)</>
          )}
        </button>

        <button
          onClick={handleCrash}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2 w-full py-2 border border-red-900/40 bg-red-950/20 hover:bg-red-950/45 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-red-400 transition-all rounded-sm font-mono"
        >
          {loading === "crash" ? (
            <><Spinner /> SIMULATING_CRASH...</>
          ) : (
            <>SIMULATE_CRASH_AT_STEP_{crashAtStep}</>
          )}
        </button>

        <button
          onClick={handleResume}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2 w-full py-2 border border-emerald-900/40 bg-emerald-950/20 hover:bg-emerald-950/45 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-emerald-400 transition-all rounded-sm font-mono"
        >
          {loading === "resume" ? (
            <><Spinner /> RESUMING_SESSION...</>
          ) : (
            <>RESUME_FROM_LAST_CHECKPOINT</>
          )}
        </button>
      </div>

      {/* Status */}
      {status && (
        <div className={`rounded-sm border px-3 py-2 text-xs font-mono ${statusColors[status.type]}`}>
          {status.msg}
        </div>
      )}

      {/* Savings */}
      {savings && (
        <div className="rounded-sm border border-zinc-800 bg-zinc-900/40 p-3 font-mono">
          <p className="text-[9px] font-bold uppercase tracking-widest text-emerald-400 mb-2">
            SAVINGS_REPORT (VS RESTART)
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <SavingsStat label="Skipped" value={String(savings.stepsSkipped)} unit="steps" color="text-emerald-400" />
            <SavingsStat label="Latency" value={(savings.estimatedTimeSavedMs / 1000).toFixed(1)} unit="sec" color="text-emerald-400" />
            <SavingsStat label="Tokens" value={savings.estimatedTokensSaved >= 1000 ? `${(savings.estimatedTokensSaved / 1000).toFixed(1)}k` : String(savings.estimatedTokensSaved)} unit="tok" color="text-emerald-400" />
          </div>
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin w-3 h-3 text-current" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

function SavingsStat({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) {
  return (
    <div className="flex flex-col items-center bg-zinc-950 border border-zinc-800/80 rounded-sm py-1.5 px-0.5 gap-0.5 font-mono">
      <span className={`text-sm font-bold tabular-nums ${color}`}>{value}</span>
      <span className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">{unit}</span>
      <span className="text-[8px] text-zinc-400 text-center leading-tight uppercase font-semibold">{label}</span>
    </div>
  );
}
