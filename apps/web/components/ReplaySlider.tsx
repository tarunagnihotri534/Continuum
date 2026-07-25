"use client";

import type { AgentCheckpoint } from "@recoverpoint/core";

interface ReplaySliderProps {
  checkpoints: AgentCheckpoint[];
  value: number;
  onChange: (step: number) => void;
}

const STATUS_COLOR: Record<AgentCheckpoint["status"], string> = {
  completed: "text-emerald-450",
  crashed: "text-red-400",
  in_progress: "text-cyan-400",
};

const STATUS_LABEL: Record<AgentCheckpoint["status"], string> = {
  completed: "RECOVERED",
  crashed: "FAILED",
  in_progress: "RUNNING",
};

export default function ReplaySlider({ checkpoints, value, onChange }: ReplaySliderProps) {
  if (checkpoints.length < 2) return null;

  const steps = checkpoints.map((c) => c.stepNumber);
  const min = Math.min(...steps);
  const max = Math.max(...steps);
  const current = checkpoints.find((c) => c.stepNumber === value);

  return (
    <div className="flex flex-col gap-2 font-mono">
      <div className="flex items-center gap-3">
        <span className="text-[10px] text-zinc-500 tabular-nums w-12 text-right">
          ST_{String(min).padStart(2, "0")}
        </span>
        <div className="flex-1 relative flex items-center">
          <input
            type="range"
            min={min}
            max={max}
            value={value}
            step={1}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer h-1.5"
          />
        </div>
        <span className="text-[10px] text-zinc-500 tabular-nums w-12">
          ST_{String(max).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-1.5 min-w-[7.5rem] border-l border-zinc-800 pl-3">
          <span className="text-xs font-bold text-cyan-400 tabular-nums">
            ST_{String(value).padStart(2, "0")}
          </span>
          {current && (
            <span className={`text-[9px] font-bold tracking-wider ${STATUS_COLOR[current.status]}`}>
              ({STATUS_LABEL[current.status]})
            </span>
          )}
        </div>
      </div>

      {/* Step pip markers */}
      <div className="flex justify-between px-16">
        {checkpoints.map((cp) => (
          <button
            key={cp.stepNumber}
            onClick={() => onChange(cp.stepNumber)}
            title={`Step ${cp.stepNumber}`}
            className={`w-2 h-2 rounded-sm transition-all ${
              cp.status === "completed" ? "bg-emerald-500/80" :
              cp.status === "crashed" ? "bg-red-500/80" : "bg-cyan-500/80"
            } ${value === cp.stepNumber ? "ring-2 ring-cyan-500 scale-125" : "opacity-40 hover:opacity-100"}`}
          />
        ))}
      </div>
    </div>
  );
}
