"use client";

import { Icons } from "./Icons";

export default function ArchitectureSection() {
  return (
    <section id="architecture" className="py-20 px-4 max-w-6xl mx-auto border-t border-zinc-800/60">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FF2E4C]">
          RECOVERY MECHANICS
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-100">
          HOW RECOVERPOINT PREVENTS STATE LOSS
        </h2>
        <p className="text-sm text-zinc-400">
          Eliminate re-execution overhead when multi-step agent workflows experience unexpected failures.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Without RecoverPoint */}
        <div className="p-6 rounded-xl bg-rose-950/10 border border-rose-900/30 space-y-4">
          <div className="flex items-center gap-2 text-rose-400 font-bold font-mono text-xs uppercase">
            <Icons.X size={14} />
            <span>Without RecoverPoint (Cold Restart)</span>
          </div>

          <div className="space-y-2 text-xs font-mono text-zinc-300">
            <div className="p-2.5 rounded bg-[#0f0a0c] border border-rose-950 flex items-center justify-between text-zinc-400">
              <span>Step 1: Intent Planning</span>
              <span className="text-emerald-400 font-bold">✓ Executed</span>
            </div>
            <div className="p-2.5 rounded bg-[#0f0a0c] border border-rose-950 flex items-center justify-between text-zinc-400">
              <span>Step 2: Workspace Indexing</span>
              <span className="text-emerald-400 font-bold">✓ Executed</span>
            </div>
            <div className="p-2.5 rounded bg-[#1a0c0f] border border-rose-900/80 flex items-center justify-between text-rose-300 font-bold">
              <span>Step 3: Strategy Formulation</span>
              <span className="text-rose-400">💥 Crash / Rate Limit</span>
            </div>
            <div className="p-3 rounded bg-rose-950/40 border border-rose-900/50 text-rose-300 text-xs leading-relaxed">
              <strong>Impact:</strong> Agent restarts from Step 1 ➔ Re-runs Steps 1 and 2 ➔ Wastes 1,300+ tokens and 1.2s latency.
            </div>
          </div>
        </div>

        {/* With RecoverPoint */}
        <div className="p-6 rounded-xl bg-[#151113] border border-[#FF2E4C]/30 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 text-[#FF2E4C] font-bold font-mono text-xs uppercase">
            <Icons.CheckCircle2 size={14} />
            <span>With RecoverPoint (Checkpointed Resumption)</span>
          </div>

          <div className="space-y-2 text-xs font-mono text-zinc-300">
            <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-between">
              <span>Step 1: Intent Planning</span>
              <span className="text-emerald-400 font-bold">✓ Checkpoint #1</span>
            </div>
            <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-between">
              <span>Step 2: Workspace Indexing</span>
              <span className="text-emerald-400 font-bold">✓ Checkpoint #2</span>
            </div>
            <div className="p-2.5 rounded bg-[#201115] border border-[#FF2E4C]/40 flex items-center justify-between text-[#FF2E4C] font-bold">
              <span>Step 3: Resumed Execution</span>
              <span className="text-cyan-400">🔄 Restored from #2</span>
            </div>
            <div className="p-3 rounded bg-[#FF2E4C]/10 border border-[#FF2E4C]/30 text-[#FF2E4C] text-xs leading-relaxed">
              <strong>Outcome:</strong> Restores state from Checkpoint #2 in 0.6s ➔ Bypasses Steps 1 &amp; 2 ➔ 0 duplicate tokens spent.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
