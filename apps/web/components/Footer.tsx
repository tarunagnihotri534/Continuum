"use client";

import { Icons } from "./Icons";

export default function Footer() {
  return (
    <footer className="py-12 px-4 border-t border-zinc-800/80 bg-[#0a0a0c] text-xs font-mono text-zinc-500">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-[#FF5500]/10 border border-[#FF5500]/30 flex items-center justify-center text-[#FF5500]">
            <Icons.Logo size={11} />
          </div>
          <span className="font-bold text-zinc-200 uppercase font-sans">RECOVERPOINT</span>
          <span>© {new Date().getFullYear()}</span>
        </div>

        <div className="flex items-center gap-6">
          <a
            href="https://github.com/tarunagnihotri534/Continuum"
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-300 transition"
          >
            GitHub Repository
          </a>
          <a href="#features" className="hover:text-zinc-300 transition">Features</a>
          <a href="#architecture" className="hover:text-zinc-300 transition">Architecture</a>
          <a href="#console" className="hover:text-zinc-300 transition">Live Console</a>
        </div>
      </div>
    </footer>
  );
}
