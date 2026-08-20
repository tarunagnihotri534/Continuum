"use client";

import type { AgentCheckpoint } from "@recoverpoint/core";
import { AGENT_STEPS, TOTAL_STEPS } from "@/lib/steps";
import { Icons } from "./Icons";

interface TimelineProps {
  checkpoints: AgentCheckpoint[];
  selectedStep: number | null;
  onSelect: (stepNumber: number) => void;
  isRunning?: boolean;
}

export default function Timeline({
  checkpoints,
  selectedStep,
  onSelect,
  isRunning,
}: TimelineProps) {
  const steps = Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1);

  return (
    <div className="w-full bg-[#101216] border border-zinc-800/80 rounded-xl p-4 select-none">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-200">Pipeline Stages</span>
          <span className="text-xs text-zinc-500">• Step {selectedStep || (checkpoints.length > 0 ? checkpoints[checkpoints.length - 1].stepNumber : 1)} of 7</span>
        </div>
        <span className="text-xs text-zinc-500 font-mono">
          {checkpoints.length} Checkpoints Saved
        </span>
      </div>

      {/* Pipeline track */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {steps.map((stepNum) => {
          const meta = AGENT_STEPS[stepNum - 1];
          const cp = checkpoints.find((c) => c.stepNumber === stepNum);
          const hasCheckpoint = !!cp;
          const isSelected = selectedStep === stepNum;

          let status: "pending" | "running" | "crashed" | "completed" = "pending";
          if (cp) {
            if (cp.status === "in_progress") {
              status = "running";
            } else if (cp.status === "crashed") {
              status = "crashed";
            } else {
              status = "completed";
            }
          } else if (isRunning && selectedStep === stepNum) {
            status = "running";
          }

          const config = {
            pending: {
              border: "border-zinc-800/60 bg-zinc-900/30 text-zinc-500",
              dot: "bg-zinc-700",
              label: "Pending",
              icon: <span className="text-xs font-mono text-zinc-600">0{stepNum}</span>,
            },
            running: {
              border: "border-cyan-500/60 bg-cyan-950/20 text-cyan-300 shadow-md shadow-cyan-500/10",
              dot: "bg-cyan-400 animate-ping",
              label: "Running",
              icon: <Icons.RefreshCw size={13} className="text-cyan-400 animate-spin" />,
            },
            crashed: {
              border: "border-rose-500/60 bg-rose-950/20 text-rose-300 shadow-md shadow-rose-500/10",
              dot: "bg-rose-500",
              label: "Crashed",
              icon: <Icons.AlertTriangle size={13} className="text-rose-400" />,
            },
            completed: {
              border: "border-zinc-800 bg-[#14171d] text-zinc-300 hover:border-zinc-700",
              dot: "bg-emerald-400",
              label: "Done",
              icon: <Icons.CheckCircle2 size={13} className="text-emerald-400" />,
            },
          }[status];

          return (
            <button
              key={stepNum}
              disabled={!hasCheckpoint && !isRunning}
              onClick={() => onSelect(stepNum)}
              className={`flex flex-col justify-between p-3 rounded-lg border text-left transition-all ${
                config.border
              } ${
                isSelected
                  ? "ring-2 ring-cyan-400 border-cyan-400 bg-zinc-900 shadow-lg z-10"
                  : hasCheckpoint
                  ? "cursor-pointer hover:bg-zinc-850"
                  : "opacity-45 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                {config.icon}
                <span className={`text-[10px] font-medium px-1.5 py-0.2 rounded border ${
                  status === "completed" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                  status === "crashed" ? "bg-rose-500/10 text-rose-400 border-rose-500/20" :
                  status === "running" ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" :
                  "bg-zinc-800/40 text-zinc-500 border-zinc-700/30"
                }`}>
                  {config.label}
                </span>
              </div>

              <div>
                <div className={`text-xs font-semibold truncate ${isSelected ? "text-zinc-100" : "text-zinc-300"}`}>
                  {meta?.shortName || `Step ${stepNum}`}
                </div>
                <div className="text-[10px] text-zinc-500 font-mono truncate mt-0.5">
                  {meta?.tool}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
