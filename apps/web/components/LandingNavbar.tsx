"use client";

import { useState } from "react";
import { Icons } from "./Icons";

export default function LandingNavbar() {
  const [stars] = useState(0);

  return (
    <div className="fixed top-4 inset-x-0 z-50 flex justify-center px-4 select-none">
      <nav className="flex items-center justify-between w-full max-w-4xl px-5 py-2.5 rounded-full bg-[#161413]/90 border border-[#2a2420] shadow-2xl backdrop-blur-md font-mono text-xs">
        {/* Left: Logo & Brand */}
        <a href="#" className="flex items-center gap-2 text-zinc-100 hover:text-white transition">
          <div className="w-6 h-6 rounded-md bg-[#FF5500]/15 border border-[#FF5500]/40 flex items-center justify-center text-[#FF5500]">
            <Icons.Logo size={13} />
          </div>
          <span className="font-extrabold tracking-tight text-sm text-zinc-100 uppercase font-sans">
            RECOVERPOINT
          </span>
        </a>

        {/* Center: Nav Links */}
        <div className="hidden md:flex items-center gap-6 font-mono text-[11px] font-medium tracking-widest uppercase text-zinc-400">
          <a href="#features" className="hover:text-[#FF5500] transition">FEATURES</a>
          <a href="#architecture" className="hover:text-[#FF5500] transition">ARCHITECTURE</a>
          <a href="#console" className="hover:text-[#FF5500] transition">LIVE CONSOLE</a>
          <a href="#faq" className="hover:text-[#FF5500] transition">FAQ</a>
          <a href="#docs" className="hover:text-[#FF5500] transition">DOCS</a>
        </div>

        {/* Right: GitHub Stars */}
        <a
          href="https://github.com/tarunagnihotri534/Continuum"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#201c1a] hover:bg-[#282320] border border-[#342c26] text-zinc-300 transition text-[11px] font-mono"
        >
          <Icons.Github size={12} />
          <span className="text-amber-400 font-bold">★</span>
          <span className="font-semibold text-zinc-200">{stars}</span>
        </a>
      </nav>
    </div>
  );
}
