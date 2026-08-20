"use client";

import { Icons } from "./Icons";

const FEATURES = [
  {
    icon: <Icons.Database size={18} className="text-[#FF5500]" />,
    title: "Atomic SQLite Persistence",
    description: "Every step is wrapped with ACID transactions in SQLite. Memory snapshots, message logs, and tool parameters are committed atomically.",
  },
  {
    icon: <Icons.RotateCcw size={18} className="text-[#FF5500]" />,
    title: "Zero-Loss Failure Recovery",
    description: "If an LLM rate-limit or API exception occurs at Step N, execution resumes from Checkpoint N-1 without repeating prior expensive steps.",
  },
  {
    icon: <Icons.Layers size={18} className="text-[#FF5500]" />,
    title: "Pipeline Execution DAG",
    description: "Real-time visual monitoring of multi-stage agent pipelines. Track healthy stages, active steps, and failed nodes with precision.",
  },
  {
    icon: <Icons.Activity size={18} className="text-[#FF5500]" />,
    title: "Time-Travel Scrubbing",
    description: "Scrub backward and forward through historical execution states. Compare memory state additions (+N keys) and output logs.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 px-4 max-w-6xl mx-auto border-t border-zinc-800/60">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FF5500]">
          ENGINE CAPABILITIES
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-100">
          BUILT FOR HIGH-RELIABILITY LLM PIPELINES
        </h2>
        <p className="text-sm text-zinc-400">
          Everything you need to audit, inspect, and recover long-running agent workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {FEATURES.map((feat, idx) => (
          <div
            key={idx}
            className="p-5 rounded-xl bg-[#121110] border border-zinc-800/80 hover:border-[#FF5500]/40 transition space-y-3 group"
          >
            <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center group-hover:scale-105 transition">
              {feat.icon}
            </div>
            <h3 className="text-sm font-bold text-zinc-200 font-sans tracking-tight">
              {feat.title}
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              {feat.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
