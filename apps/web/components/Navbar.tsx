"use client";

import { useState } from "react";
import { Icons } from "./Icons";

interface NavbarProps {
  sessionId: string;
  onNewSession: () => void;
  onOpenGuide: () => void;
  lastStatus: string | null;
}

export default function Navbar({
  sessionId,
  onNewSession,
  onOpenGuide,
  lastStatus,
}: NavbarProps) {
  const [copied, setCopied] = useState(false);

  function copySession() {
    navigator.clipboard.writeText(sessionId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const statusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
    completed: {
      bg: "bg-emerald-500/10 border-emerald-500/20",
      text: "text-emerald-400",
      dot: "bg-emerald-400",
      label: "Pipeline Healthy",
    },
    crashed: {
      bg: "bg-rose-500/10 border-rose-500/20",
      text: "text-rose-400",
      dot: "bg-rose-400 animate-pulse",
      label: "Failure Intercepted",
    },
    in_progress: {
      bg: "bg-cyan-500/10 border-cyan-500/20",
      text: "text-cyan-400",
      dot: "bg-cyan-400 animate-ping",
      label: "Executing Steps",
    },
  };

  const status = lastStatus ? statusConfig[lastStatus] || null : null;

  return (
    <header className="h-14 px-6 border-b border-zinc-800/80 bg-[#0b0c0e] flex items-center justify-between z-30 select-none">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-cyan-400 shadow-sm">
          <Icons.Logo size={14} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-sm text-zinc-100 tracking-tight">RecoverPoint</h1>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-800 border border-zinc-700/50 text-zinc-400">
              v0.1
            </span>
          </div>
          <p className="text-xs text-zinc-400 hidden sm:block">
            LLM Agent Checkpoint &amp; Recovery Control Panel
          </p>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {status && (
          <div className={`hidden md:flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${status.bg} ${status.text}`}>
            <span className={`w-2 h-2 rounded-full ${status.dot}`} />
            <span>{status.label}</span>
          </div>
        )}

        {/* Session ID badge */}
        <button
          onClick={copySession}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-xs font-mono transition"
          title="Click to copy session ID"
        >
          <span className="text-zinc-500 text-[10px]">Session:</span>
          <span className="font-semibold text-zinc-200">{sessionId.slice(0, 14)}...</span>
          {copied ? <Icons.Check size={12} className="text-emerald-400" /> : <Icons.Copy size={12} className="text-zinc-500" />}
        </button>

        {/* New Session button */}
        <button
          onClick={onNewSession}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition"
        >
          <Icons.Plus size={13} />
          <span>New Session</span>
        </button>

        {/* Architecture guide */}
        <button
          onClick={onOpenGuide}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs font-medium transition"
        >
          <Icons.HelpCircle size={13} />
          <span className="hidden sm:inline">How it Works</span>
        </button>
      </div>
    </header>
  );
}
