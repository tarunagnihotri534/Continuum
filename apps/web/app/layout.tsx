import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RecoverPoint — LLM Agent Checkpoint & Recovery",
  description: "Visual checkpointing and crash recovery for LLM agents",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-full min-h-screen bg-[#0f1115] text-zinc-100 antialiased overflow-hidden">
        {children}
      </body>
    </html>
  );
}
