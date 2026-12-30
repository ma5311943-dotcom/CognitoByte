"use client";
import React from "react";
import { Cpu, Zap, Bot, Database, Workflow, ShieldCheck, Sparkles, Layers, MessageSquare, Terminal } from "lucide-react";

const TECH_ITEMS = [
  { name: "n8n Automation", icon: Workflow, color: "text-rose-700 border-rose-300 bg-rose-50" },
  { name: "OpenAI GPT-4o", icon: Sparkles, color: "text-emerald-700 border-emerald-300 bg-emerald-50" },
  { name: "Anthropic Claude", icon: Bot, color: "text-amber-700 border-amber-300 bg-amber-50" },
  { name: "Groq LPU (Ultra-Fast)", icon: Zap, color: "text-orange-700 border-orange-300 bg-orange-50" },
  { name: "WhatsApp Cloud API", icon: MessageSquare, color: "text-green-700 border-green-300 bg-green-50" },
  { name: "MongoDB Atlas", icon: Database, color: "text-emerald-700 border-emerald-300 bg-emerald-50" },
  { name: "LangChain Agents", icon: Cpu, color: "text-cyan-700 border-cyan-300 bg-cyan-50" },
  { name: "Next.js 14 Fullstack", icon: Terminal, color: "text-slate-800 border-slate-300 bg-white" },
  { name: "Enterprise Security", icon: ShieldCheck, color: "text-indigo-700 border-indigo-300 bg-indigo-50" },
  { name: "Custom API Pipelines", icon: Layers, color: "text-brand-700 border-brand-300 bg-brand-50" },
];

export function TechMarquee() {
  return (
    <div className="relative py-8 bg-[#dfe8fa] border-y border-slate-200 overflow-hidden">
      {/* Side gradient fade masks */}
      <div className="absolute left-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-r from-[#dfe8fa] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-l from-[#dfe8fa] to-transparent z-10 pointer-events-none" />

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

