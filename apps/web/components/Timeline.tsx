"use client";

import type { AgentCheckpoint } from "@recoverpoint/core";

interface TimelineProps {
  checkpoints: AgentCheckpoint[];
  selectedStep: number | null;
  onSelect: (stepNumber: number) => void;
}

const TOTAL_STEPS = 7;

export default function Timeline({ checkpoints, selectedStep, onSelect }: TimelineProps) {
  if (checkpoints.length === 0) {
    return (
      <div className="flex items-center justify-center py-6 border border-dashed border-zinc-800 bg-[#17191f]/20 rounded-sm">
        <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest">
          [NO_CHECKPOINT_DATA_FOR_SESSION]
        </span>
      </div>
    );
  }

  const steps = Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1);

  return (
    <div className="grid grid-cols-7 gap-2">
      {steps.map((stepNum) => {
        const cp = checkpoints.find((c) => c.stepNumber === stepNum);
        const hasCheckpoint = !!cp;
        const isSelected = selectedStep === stepNum;

        let status: "pending" | "running" | "failed" | "recovered" = "pending";
        if (cp) {
          if (cp.status === "in_progress") {
            status = "running";
          } else if (cp.status === "crashed") {
            status = "failed";
          } else {
            status = "recovered";
          }
        }

        const statusConfig = {
          pending: {
            borderLeft: "border-l-zinc-700/50",
            bg: "bg-zinc-900/10",
            text: "text-zinc-500",
            border: "border-zinc-800/60",
            label: "PENDING",
          },
          running: {
            borderLeft: "border-l-cyan-500",
            bg: "bg-cyan-950/10 animate-pulse",
            text: "text-cyan-400",
            border: "border-zinc-800",
            label: "RUNNING",
          },
          failed: {
            borderLeft: "border-l-red-500",
            bg: "bg-red-950/10",
            text: "text-red-500",
            border: "border-zinc-800",
            label: "FAILED",
          },
          recovered: {
            borderLeft: "border-l-emerald-500",
            bg: "bg-[#17191f]",
            text: "text-emerald-400",
            border: "border-zinc-800",
            label: "RECOVERED",
          },
        };

        const config = statusConfig[status];

        return (
          <button
            key={stepNum}
            disabled={!hasCheckpoint}
            onClick={() => onSelect(stepNum)}
            className={`flex flex-col items-start justify-between p-2 h-14 border border-l-4 text-left transition-all font-mono rounded-sm select-none ${
              config.border
            } ${config.borderLeft} ${config.bg} ${
              isSelected
                ? "ring-1 ring-cyan-500 border-cyan-500 z-10"
                : hasCheckpoint
                ? "hover:bg-zinc-800/40 cursor-pointer"
                : "opacity-50 cursor-not-allowed"
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <span className={`text-[10px] font-bold ${isSelected ? "text-cyan-400" : "text-zinc-400"}`}>
                STEP_{String(stepNum).padStart(2, "0")}
              </span>
              {isSelected && <span className="w-1.5 h-1.5 bg-cyan-400 rounded-sm" />}
            </div>
            <span className={`text-[9px] font-semibold tracking-wider ${config.text}`}>
              {config.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
