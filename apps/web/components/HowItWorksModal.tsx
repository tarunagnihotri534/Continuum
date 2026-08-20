"use client";

import { Icons } from "./Icons";

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HowItWorksModal({ isOpen, onClose }: HowItWorksModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm select-none">
      <div className="relative w-full max-w-2xl bg-[#111318] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-[#14171e]">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-cyan-400">
              <Icons.Logo size={13} />
            </div>
            <div>
              <h2 className="text-xs font-semibold text-zinc-100">RecoverPoint State Architecture</h2>
              <p className="text-[11px] text-zinc-400">Deterministic SQLite state checkpointing for multi-stage agents</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 p-1 rounded hover:bg-zinc-800 transition"
          >
            <Icons.X size={14} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs text-zinc-300">
          {/* Core concept cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-zinc-100 font-semibold text-xs">
                <Icons.Database size={13} className="text-cyan-400" />
                <span>1. State Snapshot</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Each agent stage is wrapped with atomic state persistence directly committed to SQLite.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-zinc-100 font-semibold text-xs">
                <Icons.AlertTriangle size={13} className="text-rose-400" />
                <span>2. Crash Isolation</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Runtime exceptions freeze error diagnostics into a crash record without corrupting previous healthy snapshots.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-zinc-100 font-semibold text-xs">
                <Icons.RotateCcw size={13} className="text-emerald-400" />
                <span>3. Zero-Loss Resume</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Resuming restores memory context up to Step N-1, bypassing prior expensive tool executions.
              </p>
            </div>
          </div>

          {/* Lifecycle diagram */}
          <div className="p-3.5 rounded-lg bg-[#0b0c10] border border-zinc-800 space-y-2">
            <div className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
              Execution Lifecycle Comparison
            </div>
            <div className="space-y-2 font-mono text-[11px]">
              <div className="p-2.5 rounded bg-rose-500/5 border border-rose-500/20 text-rose-300">
                <span className="font-semibold text-rose-400">Without RecoverPoint:</span> Crash at Step 5 ➔ Full Restart ➔ Re-runs Steps 1–4 from scratch (300% redundant latency &amp; token spend).
              </div>
              <div className="p-2.5 rounded bg-emerald-500/5 border border-emerald-500/20 text-emerald-300">
                <span className="font-semibold text-emerald-400">With RecoverPoint:</span> Crash at Step 5 ➔ Loads Checkpoint #4 ➔ Resumes Step 5 directly (0 duplicate tokens).
              </div>
            </div>
          </div>

          {/* Quick guide */}
          <div className="space-y-1.5">
            <h4 className="font-semibold text-zinc-200 text-xs">How to test the console:</h4>
            <ul className="space-y-1 text-zinc-400 text-xs list-disc list-inside">
              <li><strong className="text-zinc-300">Simulate Failure:</strong> Set the failure point slider to Step 3 and click <span className="text-rose-400 font-mono">Simulate Failure</span>.</li>
              <li><strong className="text-zinc-300">Inspect Diagnostics:</strong> Click on the red Step 3 node in the timeline to view the stack trace and memory state.</li>
              <li><strong className="text-zinc-300">Resume Pipeline:</strong> Click <span className="text-emerald-400 font-mono">Resume from Checkpoint</span> to observe zero-loss recovery and review the telemetry metrics.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-zinc-800 bg-[#14171e] flex justify-end">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
