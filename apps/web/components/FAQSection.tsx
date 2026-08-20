"use client";

import { useState } from "react";
import { Icons } from "./Icons";

const FAQS = [
  {
    q: "How does RecoverPoint persist agent state?",
    a: "RecoverPoint uses node:sqlite to persist checkpoints synchronously with ACID guarantees. Each step stores session IDs, agent memory, conversation history, and tool invocation metadata.",
  },
  {
    q: "Does RecoverPoint work with OpenAI, Anthropic, or Gemini?",
    a: "Yes! RecoverPoint is completely framework-agnostic. You can wrap any LLM call, Anthropic SDK method, or custom tool function with withCheckpoint().",
  },
  {
    q: "How much latency does checkpointing add?",
    a: "SQLite operations run locally in process memory, taking less than 1ms per step — virtually zero overhead compared to multi-second LLM network calls.",
  },
  {
    q: "Can I use RecoverPoint in a monorepo or production server?",
    a: "Absolutely. RecoverPoint's core package (@recoverpoint/core) is standalone and zero-dependency, making it lightweight for production Node.js services.",
  },
];

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 px-4 max-w-4xl mx-auto border-t border-zinc-800/60">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FF5500]">
          FREQUENTLY ASKED QUESTIONS
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-100">
          EVERYTHING YOU NEED TO KNOW
        </h2>
      </div>

      <div className="space-y-3 font-sans">
        {FAQS.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="rounded-xl bg-[#121110] border border-zinc-800/80 overflow-hidden transition"
            >
              <button
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between text-sm font-semibold text-zinc-200 hover:text-white transition"
              >
                <span>{faq.q}</span>
                <Icons.ChevronDown
                  size={14}
                  className={`text-zinc-500 transition-transform ${isOpen ? "rotate-180 text-[#FF5500]" : ""}`}
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 text-xs text-zinc-400 leading-relaxed border-t border-zinc-800/40 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
