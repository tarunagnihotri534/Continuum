import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RecoverPoint — Checkpointing & Recovery Engine for LLM Agents",
  description: "Bugs, timeouts, rate-limits — caught and recovered mid-execution with zero state loss.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800;12..96,900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-full min-h-screen bg-[#0b0b0d] text-zinc-100 antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
