"use client";
import React from "react";
import { Cpu, Zap, Bot, Database, Workflow, ShieldCheck, Sparkles, Layers, MessageSquare, Terminal } from "lucide-react";

const TECH_ITEMS = [
  { name: "n8n Automation", icon: Workflow, color: "text-rose-700 border-rose-200 bg-rose-50" },
  { name: "OpenAI GPT-4o", icon: Sparkles, color: "text-emerald-700 border-emerald-200 bg-emerald-50" },
  { name: "Anthropic Claude", icon: Bot, color: "text-amber-700 border-amber-200 bg-amber-50" },
  { name: "Groq LPU (Ultra-Fast)", icon: Zap, color: "text-orange-700 border-orange-200 bg-orange-50" },
  { name: "WhatsApp Cloud API", icon: MessageSquare, color: "text-green-700 border-green-200 bg-green-50" },
  { name: "MongoDB Atlas", icon: Database, color: "text-emerald-700 border-emerald-200 bg-emerald-50" },
  { name: "LangChain Agents", icon: Cpu, color: "text-cyan-700 border-cyan-200 bg-cyan-50" },
  { name: "Next.js 14 Fullstack", icon: Terminal, color: "text-slate-800 border-slate-200 bg-white" },
  { name: "Enterprise Security", icon: ShieldCheck, color: "text-indigo-700 border-indigo-200 bg-indigo-50" },
  { name: "Custom API Pipelines", icon: Layers, color: "text-brand-700 border-brand-200 bg-brand-50" },
];

export function TechMarquee() {
  return (
    <section
      aria-label="Supported technologies and platforms"
      className="relative py-6 bg-[#dfe8fa] border-y border-slate-200 overflow-hidden group"
    >
      <div className="container-wide px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-[#e6edfb] py-2.5">
          <div className="marquee-track flex w-max">
            {[...TECH_ITEMS, ...TECH_ITEMS].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={`${item.name}-${idx}`}
                  className={`flex items-center gap-2.5 mx-2 px-4 py-2 rounded-full border text-xs font-semibold uppercase tracking-wider shadow-sm transition-transform duration-200 hover:scale-105 cursor-default select-none ${item.color}`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style jsx>{`
        .marquee-track {
          animation: marqueeScroll 32s linear infinite;
        }
        .group:hover .marquee-track,
        .group:focus-within .marquee-track {
          animation-play-state: paused;
        }
        @keyframes marqueeScroll {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-track {
            animation: none;
            flex-wrap: wrap;
            justify-content: center;
            width: 100%;
            gap: 0.5rem;
          }
        }
      `}</style>
    </section>
  );
}
