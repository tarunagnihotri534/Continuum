"use client";

import { useEffect, useState, useRef } from "react";
import type { AgentCheckpoint } from "@recoverpoint/core";
import { Icons } from "./Icons";

interface ReplaySliderProps {
  checkpoints: AgentCheckpoint[];
  value: number;
  onChange: (stepNumber: number) => void;
}

export default function ReplaySlider({ checkpoints, value, onChange }: ReplaySliderProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const minStep = checkpoints.length > 0 ? checkpoints[0].stepNumber : 1;
  const maxStep = checkpoints.length > 0 ? checkpoints[checkpoints.length - 1].stepNumber : 1;
  const crashedCheckpoint = checkpoints.find((c) => c.status === "crashed");

  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = setInterval(() => {
        onChange(value >= maxStep ? minStep : value + 1);
      }, 900);
    } else if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current);
    }

    return () => {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    };
  }, [isPlaying, value, minStep, maxStep, onChange]);

  useEffect(() => {
    if (value >= maxStep && isPlaying) {
      setIsPlaying(false);
    }
  }, [value, maxStep, isPlaying]);

  if (checkpoints.length <= 1) {
    return null;
  }

  function handlePrev() {
    setIsPlaying(false);
    if (value > minStep) onChange(value - 1);
  }

  function handleNext() {
    setIsPlaying(false);
    if (value < maxStep) onChange(value + 1);
  }

  function togglePlay() {
    if (!isPlaying && value >= maxStep) {
      onChange(minStep);
    }
    setIsPlaying(!isPlaying);
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3 py-1.5 bg-[#0f1115] border border-zinc-800/80 rounded-md text-xs select-none">
      {/* Controls */}
      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
        <div className="flex items-center gap-1">
          <button
            onClick={togglePlay}
            title={isPlaying ? "Pause playback" : "Play step replay"}
            className="flex items-center justify-center w-6 h-6 rounded bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 transition border border-zinc-700/50"
          >
            {isPlaying ? <Icons.Pause size={10} /> : <Icons.Play size={10} />}
          </button>
          <button
            onClick={handlePrev}
            disabled={value <= minStep}
            title="Previous step"
            className="flex items-center justify-center w-6 h-6 rounded bg-zinc-900 hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-400 transition border border-zinc-800"
          >
            <Icons.StepBack size={10} />
          </button>
          <button
            onClick={handleNext}
            disabled={value >= maxStep}
            title="Next step"
            className="flex items-center justify-center w-6 h-6 rounded bg-zinc-900 hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-400 transition border border-zinc-800"
          >
            <Icons.StepForward size={10} />
          </button>
        </div>

        <div className="text-xs text-zinc-400 font-mono">
          State: <span className="text-zinc-200 font-semibold">Step {String(value).padStart(2, "0")}</span>
          <span className="text-zinc-600"> / {String(maxStep).padStart(2, "0")}</span>
        </div>
      </div>

      {/* Slider */}
      <div className="flex-1 w-full flex items-center gap-2.5 px-2">
        <span className="text-[10px] text-zinc-600 font-mono">01</span>
        <div className="relative flex-1 flex items-center">
          <input
            type="range"
            min={minStep}
            max={maxStep}
            step={1}
            value={value}
            onChange={(e) => {
              setIsPlaying(false);
              onChange(Number(e.target.value));
            }}
            className="w-full accent-cyan-400 cursor-pointer"
          />
          {crashedCheckpoint && (
            <div
              title={`Crashed at Step ${crashedCheckpoint.stepNumber}`}
              style={{
                left: `${((crashedCheckpoint.stepNumber - minStep) / Math.max(1, maxStep - minStep)) * 100}%`,
              }}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 bg-rose-500 rounded-full border border-black pointer-events-none shadow-sm shadow-rose-500/50"
            />
          )}
        </div>
        <span className="text-[10px] text-zinc-600 font-mono">{String(maxStep).padStart(2, "0")}</span>
      </div>

      {/* Shortcuts */}
      <div className="flex items-center gap-1.5 text-[11px]">
        {crashedCheckpoint && (
          <button
            onClick={() => {
              setIsPlaying(false);
              onChange(crashedCheckpoint.stepNumber);
            }}
            className="px-2 py-0.5 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-medium transition"
          >
            Go to Crash
          </button>
        )}
        <button
          onClick={() => {
            setIsPlaying(false);
            onChange(maxStep);
          }}
          className="px-2 py-0.5 rounded bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/50 text-[10px] font-medium transition"
        >
          Latest
        </button>
      </div>
    </div>
  );
}
