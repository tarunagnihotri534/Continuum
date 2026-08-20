"use client";

import { useState } from "react";
import { Icons } from "./Icons";

export default function LandingNavbar() {
  const [stars] = useState(0);

  return (
    <div className="fixed top-4 inset-x-0 z-50 flex justify-center px-4 select-none">
      <nav className="flex items-center justify-between w-full max-w-5xl px-4 sm:px-5 py-2.5 rounded-full bg-[#120f11]/95 border border-[#2c1d23] shadow-2xl backdrop-blur-md font-mono text-xs">
        {/* Left: Brand Logo & Title */}
        <a href="#" className="flex items-center gap-2.5 text-zinc-100 hover:text-white transition group">
          <div className="w-7 h-7 rounded-lg bg-[#FF2E4C]/15 border border-[#FF2E4C]/40 flex items-center justify-center text-[#FF2E4C] group-hover:scale-105 transition">
            <Icons.Logo size={14} />
          </div>
          <div className="flex items-center gap-1.5 font-sans">
            <span className="font-extrabold tracking-tight text-sm text-zinc-100 uppercase">
              RECOVERPOINT
            </span>
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#26181e] text-[#FF2E4C] border border-[#FF2E4C]/30 font-semibold">
              v0.1
            </span>
          </div>
        </a>

        {/* Center: Nav links */}
        <div className="hidden md:flex items-center gap-7 font-mono text-[11px] font-medium tracking-widest uppercase text-zinc-400">
          <a href="#features" className="hover:text-[#FF2E4C] transition flex items-center gap-1">
            <span>FEATURES</span>
          </a>
          <a href="#architecture" className="hover:text-[#FF2E4C] transition flex items-center gap-1">
            <span>ARCHITECTURE</span>
          </a>
          <a href="#console" className="hover:text-[#FF2E4C] transition flex items-center gap-1">
            <span>LIVE CONSOLE</span>
          </a>
          <a href="#faq" className="hover:text-[#FF2E4C] transition flex items-center gap-1">
            <span>FAQ</span>
          </a>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5">
          <a
            href="https://github.com/tarunagnihotri534/Continuum"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1c1417] hover:bg-[#26191f] border border-[#38222a] text-zinc-300 transition text-[11px] font-mono"
          >
            <Icons.Github size={12} />
            <span className="text-amber-400 font-bold">★</span>
            <span className="font-semibold text-zinc-200">{stars}</span>
          </a>

          <a
            href="#console"
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FF2E4C] hover:bg-[#FF4D66] text-white font-bold text-[11px] uppercase tracking-wider font-mono transition shadow-md shadow-[#FF2E4C]/25"
          >
            <Icons.Play size={11} className="fill-current" />
            <span>Launch</span>
          </a>
        </div>
      </nav>
    </div>
  );
}
