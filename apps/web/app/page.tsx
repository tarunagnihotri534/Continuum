"use client";

import { useState, useCallback } from "react";
import type { AgentCheckpoint } from "@recoverpoint/core";
import Timeline from "@/components/Timeline";
import StepDetailPanel from "@/components/StepDetailPanel";
import DemoControls from "@/components/DemoControls";
import ReplaySlider from "@/components/ReplaySlider";

const SESSION_ID = "sess_c7a9e14f82b0d39e8a";

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className="flex flex-col gap-0.5 bg-[#17191f] border border-[#2d3139] rounded-sm px-3 py-2">
      <span className={`text-lg font-bold tabular-nums font-mono ${color}`}>{value}</span>
      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">{label}</span>
      {sub && <span className="text-[9px] font-mono text-zinc-500">{sub}</span>}
    </div>
  );
}

export default function HomePage() {
  const [checkpoints, setCheckpoints] = useState<AgentCheckpoint[]>([]);
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [replayStep, setReplayStep] = useState<number | null>(null);

  const handleCheckpointsUpdated = useCallback((updated: AgentCheckpoint[]) => {
    setCheckpoints(updated);
    if (updated.length > 0) {
      const last = updated[updated.length - 1].stepNumber;
      setSelectedStep(last);
      setReplayStep(last);
    }
  }, []);

  function handleTimelineSelect(step: number) {
    setSelectedStep(step);
    setReplayStep(step);
  }

  function handleSliderChange(step: number) {
    setSelectedStep(step);
    setReplayStep(step);
  }

  const detailCheckpoint = replayStep !== null
    ? (checkpoints.find((c) => c.stepNumber === replayStep) ?? null)
    : null;

  // Stats
  const completed = checkpoints.filter((c) => c.status === "completed").length;
  const crashed = checkpoints.filter((c) => c.status === "crashed").length;
  const lastStatus = checkpoints.length > 0
    ? checkpoints[checkpoints.length - 1].status
    : null;

  return (
    <div className="flex flex-col h-screen bg-[#0f1115] text-zinc-100">
      {/* ── Top bar ──────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 py-2.5 border-b border-[#2d3139] bg-[#17191f] sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-5 h-5 bg-[#0f1115] border border-[#2d3139] flex items-center justify-center font-mono text-[10px] text-cyan-400 font-bold rounded-sm">
            RP
          </div>
          <div>
            <h1 className="text-xs font-bold text-zinc-100 leading-none tracking-tight">RECOVERPOINT</h1>
            <p className="text-[9px] text-zinc-500 mt-0.5 font-mono uppercase tracking-wider">Checkpoint &amp; Recovery Control Console</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {lastStatus && (
            <span className={`flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-sm font-mono uppercase border ${
              lastStatus === "completed" ? "bg-emerald-950/40 border-emerald-800/40 text-emerald-400" :
              lastStatus === "crashed" ? "bg-red-950/40 border-red-800/40 text-red-400" :
              "bg-cyan-950/40 border-cyan-800/40 text-cyan-400"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-sm ${
                lastStatus === "completed" ? "bg-emerald-400" :
                lastStatus === "crashed" ? "bg-red-400 animate-pulse" : "bg-cyan-400"
              }`} />
              STATUS: {lastStatus}
            </span>
          )}
          <span className="text-[10px] text-zinc-500 font-mono select-all hover:text-zinc-400 transition" title="Copy Session ID">
            SESSION_ID: {SESSION_ID}
          </span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Left sidebar ─────────────────────────────────────────── */}
        <aside className="w-80 flex-shrink-0 border-r border-[#2d3139] flex flex-col overflow-y-auto bg-[#17191f]">
          <div className="px-4 py-4 border-b border-[#2d3139]">
            <h2 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 font-mono mb-3">
              Execution Control
            </h2>
            <DemoControls sessionId={SESSION_ID} onCheckpointsUpdated={handleCheckpointsUpdated} />
          </div>

          {/* Session stats */}
          {checkpoints.length > 0 && (
            <div className="px-4 py-3 flex flex-col gap-2.5">
              <h2 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 font-mono">
                Metrics
              </h2>
              <div className="grid grid-cols-3 gap-1.5">
                <StatCard label="Total" value={checkpoints.length} sub="checkpoints" color="text-zinc-300" />
                <StatCard label="Done" value={completed} sub="steps" color="text-emerald-400" />
                <StatCard label="Crashed" value={crashed} sub="steps" color={crashed > 0 ? "text-red-400" : "text-zinc-500"} />
              </div>
            </div>
          )}
        </aside>

        {/* ── Main content ─────────────────────────────────────────── */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#0f1115]">
          {/* Timeline section */}
          <section className="px-4 py-3 border-b border-[#2d3139] bg-[#17191f]/40">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 font-mono">
                Session Timeline
              </h2>
              <span className="text-[10px] text-zinc-500 font-mono">
                INDEX: {checkpoints.length} / 7
              </span>
            </div>
            <Timeline
              checkpoints={checkpoints}
              selectedStep={selectedStep}
              onSelect={handleTimelineSelect}
            />
          </section>

          {/* Replay slider */}
          {checkpoints.length > 1 && (
            <section className="px-4 py-2.5 border-b border-[#2d3139] bg-[#17191f]/20">
              <div className="flex items-center gap-2 mb-1.5">
                <h2 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 font-mono">
                  State Scrubbing
                </h2>
              </div>
              <ReplaySlider
                checkpoints={checkpoints}
                value={replayStep ?? checkpoints[0].stepNumber}
                onChange={handleSliderChange}
              />
            </section>
          )}

          {/* Step detail */}
          <section className="flex-1 overflow-hidden flex flex-col px-4 py-3">
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 font-mono">
                Inspector
                {detailCheckpoint && <span className="ml-2 text-zinc-400 font-mono normal-case font-normal tracking-normal">— STEP_{String(detailCheckpoint.stepNumber).padStart(2, '0')}</span>}
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              <StepDetailPanel checkpoint={detailCheckpoint} />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
