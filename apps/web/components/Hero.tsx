"use client";

import { useState } from "react";
import { Icons } from "./Icons";

export default function Hero() {
  const [copied, setCopied] = useState(false);
  const installCmd = "pnpm add @recoverpoint/core";

  function handleCopy() {
    navigator.clipboard.writeText(installCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="relative pt-36 pb-20 px-4 flex flex-col items-center text-center overflow-hidden">
      {/* Background grid texture in crimson red */}
      <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] bg-[#FF2E4C]/12 rounded-full blur-3xl pointer-events-none" />

      {/* Release badge pill */}
      <a
        href="https://github.com/tarunagnihotri534/Continuum"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#181214] border border-[#2c1d22] hover:border-[#FF2E4C]/50 font-mono text-[11px] text-zinc-400 hover:text-zinc-200 transition mb-8 group z-10"
      >
        <span className="w-2 h-2 rounded-full bg-[#FF2E4C] animate-pulse" />
        <span className="font-semibold text-zinc-300">v0.1.0 OPEN SOURCE</span>
        <span className="text-zinc-600">/</span>
        <span className="group-hover:text-[#FF2E4C] transition">tarunagnihotri534/Continuum →</span>
      </a>

      {/* Massive display headline */}
      <div className="relative max-w-5xl mx-auto z-10">
        {/* Angled dashed stamp badge */}
        <div className="absolute -top-7 right-2 sm:right-8 rotate-3 border-2 border-dashed border-[#FF2E4C] px-3.5 py-1 rounded text-[#FF2E4C] font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-[#0b0a0c]/90 shadow-xl pointer-events-none hidden sm:block">
          ✓ CLEARED TO RECOVER
        </div>

        <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold uppercase tracking-tight text-zinc-100 leading-[0.93] mb-6">
          CHECKPOINT &amp; RECOVERY <br />
          FOR <br />
          <span className="text-[#FF2E4C]">LLM AGENTS</span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-lg text-zinc-400 font-sans leading-relaxed mb-8">
          Bugs, API timeouts, sensitive exceptions — <strong className="text-zinc-100 font-semibold">caught before they crash.</strong>
        </p>

        {/* Terminal Copy Box */}
        <div className="inline-flex flex-col items-center">
          <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-[#161113] border border-[#2c1d23] shadow-2xl font-mono text-xs text-zinc-200">
            <span className="text-[#FF2E4C] font-bold">$</span>
            <span className="text-zinc-100 font-semibold">{installCmd}</span>
            <button
              onClick={handleCopy}
              className="ml-4 flex items-center gap-1 px-3 py-1 rounded bg-[#241a1e] hover:bg-[#2e1f25] text-zinc-300 hover:text-white transition text-[11px] font-mono border border-[#3d2730]"
            >
              {copied ? (
                <>
                  <Icons.Check size={11} className="text-emerald-400" />
                  <span>COPIED</span>
                </>
              ) : (
                <>
                  <Icons.Copy size={11} />
                  <span>COPY</span>
                </>
              )}
            </button>
          </div>

          <div className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase mt-3">
            SCAFFOLDS A SQLITE WORKSPACE — OR TRY THE LIVE INTERACTIVE CONSOLE BELOW
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-center gap-4 mt-8">
          <a
            href="#console"
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FF2E4C] hover:bg-[#FF4D66] text-white font-bold text-xs uppercase tracking-wider font-mono transition shadow-lg shadow-[#FF2E4C]/25"
          >
            <Icons.Play size={13} className="fill-current" />
            <span>Launch Live Console</span>
          </a>

          <a
            href="https://github.com/tarunagnihotri534/Continuum"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[#181214] hover:bg-[#22181b] border border-[#2e1d23] text-zinc-300 hover:text-white font-bold text-xs uppercase tracking-wider font-mono transition"
          >
            <Icons.Terminal size={13} />
            <span>View Source Code</span>
          </a>
        </div>
      </div>
    </section>
  );
}
