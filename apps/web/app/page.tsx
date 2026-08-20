"use client";

import { useState, useCallback, useEffect } from "react";
import type { AgentCheckpoint } from "@recoverpoint/core";
import LandingNavbar from "@/components/LandingNavbar";
import Hero from "@/components/Hero";
import FeaturesSection from "@/components/FeaturesSection";
import ArchitectureSection from "@/components/ArchitectureSection";
import FAQSection from "@/components/FAQSection";
import Footer from "@/components/Footer";
import Timeline from "@/components/Timeline";
import StepDetailPanel from "@/components/StepDetailPanel";
import DemoControls from "@/components/DemoControls";
import HowItWorksModal from "@/components/HowItWorksModal";
import { Icons } from "@/components/Icons";

function generateSessionId() {
  return `sess_${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36).substring(4)}`;
}

export default function HomePage() {
  const [sessionId, setSessionId] = useState<string>("sess_c7a9e14f82b0d39e8a");
  const [checkpoints, setCheckpoints] = useState<AgentCheckpoint[]>([]);
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isResuming, setIsResuming] = useState(false);

  const loadCheckpoints = useCallback(async (sid: string) => {
    try {
      const res = await fetch(`/api/sessions/${sid}/checkpoints`);
      if (!res.ok) return;
      const data = await res.json();
      const cps: AgentCheckpoint[] = data.checkpoints || [];
      setCheckpoints(cps);
      if (cps.length > 0) {
        setSelectedStep(cps[cps.length - 1].stepNumber);
      } else {
        setSelectedStep(null);
      }
    } catch (err) {
      console.error("Failed to load checkpoints:", err);
    }
  }, []);

  useEffect(() => {
    loadCheckpoints(sessionId);
  }, [sessionId, loadCheckpoints]);

  const handleCheckpointsUpdated = useCallback((updated: AgentCheckpoint[]) => {
    setCheckpoints(updated);
    if (updated.length > 0) {
      setSelectedStep(updated[updated.length - 1].stepNumber);
    } else {
      setSelectedStep(null);
    }
  }, []);

  function handleTimelineSelect(step: number) {
    setSelectedStep(step);
  }

  function handleNewSession() {
    const newId = generateSessionId();
    setSessionId(newId);
    setCheckpoints([]);
    setSelectedStep(null);
  }

  async function handleQuickResume() {
    setIsResuming(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/resume`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: "Resume agent task pipeline" }),
      });
      if (res.ok) {
        await loadCheckpoints(sessionId);
      }
    } catch (err) {
      console.error("Error resuming:", err);
    } finally {
      setIsResuming(false);
    }
  }

  const detailCheckpoint =
    selectedStep !== null
      ? checkpoints.find((c) => c.stepNumber === selectedStep) ?? null
      : null;

  const previousCheckpoint =
    detailCheckpoint && detailCheckpoint.stepNumber > 1
      ? checkpoints.find((c) => c.stepNumber === detailCheckpoint.stepNumber - 1) ?? null
      : null;

  return (
    <div className="min-h-screen bg-[#0b0a0c] text-zinc-100 font-sans overflow-x-hidden selection:bg-[#FF2E4C] selection:text-white">
      {/* ── Floating Capsule Navbar ──────────────────────────────────── */}
      <LandingNavbar />

      {/* ── Hero Section ─────────────────────────────────────────────── */}
      <Hero />

      {/* ── Features Matrix ─────────────────────────────────────────── */}
      <FeaturesSection />

      {/* ── Architecture Comparison ────────────────────────────────── */}
      <ArchitectureSection />

      {/* ── Embedded Interactive Console Section ────────────────────── */}
      <section id="console" className="py-20 px-4 max-w-6xl mx-auto border-t border-zinc-800/60 scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FF2E4C]">
            INTERACTIVE SIMULATOR
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-100">
            TEST RECOVERPOINT LIVE
          </h2>
          <p className="text-sm text-zinc-400">
            Run full agent tasks, inject simulated failures, and verify zero-loss resumption in real time.
          </p>
        </div>

        {/* Live Console Shell */}
        <div className="space-y-5">
          {/* Top Session Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#141312] border border-zinc-800 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FF5500] animate-pulse" />
              <span className="text-zinc-400">Session ID:</span>
              <span className="font-semibold text-zinc-100">{sessionId}</span>
            </div>
            <button
              onClick={handleNewSession}
              className="px-3 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition"
            >
              + New Session
            </button>
          </div>

          {/* Execution Controls */}
          <DemoControls
            sessionId={sessionId}
            onCheckpointsUpdated={handleCheckpointsUpdated}
            checkpoints={checkpoints}
            onClearSession={() => {
              setCheckpoints([]);
              setSelectedStep(null);
            }}
          />

          {/* Pipeline Tracker */}
          <Timeline
            checkpoints={checkpoints}
            selectedStep={selectedStep}
            onSelect={handleTimelineSelect}
          />

          {/* Inspector Panel */}
          <StepDetailPanel
            checkpoint={detailCheckpoint}
            previousCheckpoint={previousCheckpoint}
            onResume={handleQuickResume}
            isResuming={isResuming}
          />
        </div>
      </section>

      {/* ── FAQ Section ─────────────────────────────────────────────── */}
      <FAQSection />

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <Footer />

      {/* ── Modal ──────────────────────────────────────────────────── */}
      <HowItWorksModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </div>
  );
}
