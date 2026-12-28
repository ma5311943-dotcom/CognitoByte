"use client";
import React from "react";
import { Cpu, Zap, Bot, Database, Workflow, ShieldCheck, Sparkles, Layers, MessageSquare, Terminal } from "lucide-react";

const TECH_ITEMS = [
  { name: "n8n Automation", icon: Workflow, color: "text-rose-300 border-rose-400/25 bg-rose-400/15" },
  { name: "OpenAI GPT-4o", icon: Sparkles, color: "text-emerald-300 border-emerald-400/25 bg-emerald-400/15" },
  { name: "Anthropic Claude", icon: Bot, color: "text-amber-300 border-amber-400/25 bg-amber-400/15" },
  { name: "Groq LPU (Ultra-Fast)", icon: Zap, color: "text-orange-300 border-orange-400/25 bg-orange-400/15" },
  { name: "WhatsApp Cloud API", icon: MessageSquare, color: "text-green-300 border-green-400/25 bg-green-400/15" },
  { name: "MongoDB Atlas", icon: Database, color: "text-emerald-300 border-emerald-400/25 bg-emerald-400/15" },
  { name: "LangChain Agents", icon: Cpu, color: "text-cyan-300 border-cyan-400/25 bg-cyan-400/15" },
  { name: "Next.js 14 Fullstack", icon: Terminal, color: "text-white border-white/25 bg-white/15" },
  { name: "Enterprise Security", icon: ShieldCheck, color: "text-indigo-200 border-indigo-300/25 bg-indigo-400/15" },
  { name: "Custom API Pipelines", icon: Layers, color: "text-[#9cb1ff] border-[#7b94ff]/30 bg-[#5d7cfa]/15" },
];

export function TechMarquee() {
  return (
    <div className="relative py-8 bg-[#161b2e] border-y border-white/[0.1] overflow-hidden">
      {/* Side gradient fade masks */}
      <div className="absolute left-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-r from-[#161b2e] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-l from-[#161b2e] to-transparent z-10 pointer-events-none" />

      <div className="flex w-max animate-shimmer" style={{ animation: "marquee 35s linear infinite" }}>
        {[...TECH_ITEMS, ...TECH_ITEMS, ...TECH_ITEMS].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className={`flex items-center gap-2.5 mx-3 px-4 py-2 rounded-full border text-xs font-semibold uppercase tracking-wider backdrop-blur-md transition-all hover:scale-105 cursor-default select-none ${item.color}`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.name}</span>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }
      `}</style>
    </div>
  );
}

