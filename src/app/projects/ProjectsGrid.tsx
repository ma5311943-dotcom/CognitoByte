"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { CATEGORY_LABELS, isDirectVideoUrl, cn } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";

interface ProjectItem {
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  imageUrl: string;
  videoUrl?: string;
  results: Array<{ metric: string; label: string }>;
}

const FILTERS = [
  { value: "all", label: "All Projects" },
  { value: "n8n", label: "n8n Automation" },
  { value: "ai-agent", label: "AI Agent" },
  { value: "chatbot", label: "Chatbot" },
  { value: "workflow", label: "Workflow" },
  { value: "web-dev", label: "Web Dev" },
];

export function ProjectsGrid({ projects }: { projects: ProjectItem[] }) {
  const [active, setActive] = useState("all");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: projects.length };
    for (const p of projects) {
      if (p.category) map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [projects]);

  const filtered =
    active === "all" ? projects : projects.filter((p) => p.category === active);

  return (
    <section className="section-padding bg-[#eaf0fb] min-h-[60vh]">
      <div className="container-tight">
        <div className="flex flex-wrap gap-2.5 mb-12">
          {FILTERS.map((f) => {
            const count = counts[f.value] ?? 0;
            const isActive = active === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setActive(f.value)}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border cursor-pointer active:scale-95",
                  isActive
                    ? "bg-brand-600 text-white border-brand-600 shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:border-brand-300 hover:text-brand-700 hover:bg-slate-50"
                )}
              >
                <span>{f.label}</span>
                <span
                  className={cn(
                    "text-[11px] font-mono px-1.5 py-0.5 rounded-full leading-none",
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 px-6 text-slate-600 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <p className="font-medium mb-3">No projects in this category yet.</p>
            <button
              type="button"
              onClick={() => setActive("all")}
              className="btn-secondary text-xs py-2 px-4"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((project) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="group overflow-hidden hover:border-brand-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full bg-white border border-slate-200 rounded-2xl shadow-sm"
              >
                <div className="relative aspect-video bg-slate-100 overflow-hidden shrink-0">
                  {project.videoUrl && isDirectVideoUrl(project.videoUrl) ? (
                    <video
                      src={project.videoUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      poster={project.imageUrl || undefined}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <SafeImage
                      src={project.imageUrl}
                      alt={project.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      fallback={
                        <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
                          <span className="text-5xl font-black text-brand-300/60">
                            {project.title?.[0] || "C"}
                          </span>
                        </div>
                      }
                    />
                  )}
                  {project.videoUrl && !isDirectVideoUrl(project.videoUrl) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/25 group-hover:bg-slate-900/40 transition-colors duration-300">
                      <div className="w-12 h-12 rounded-full bg-slate-900/75 flex items-center justify-center group-hover:bg-brand-600 group-hover:scale-110 transition-all duration-300 shadow-lg border border-white/30">
                        <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                      </div>
                    </div>
                  )}
                  {project.category && (
                    <span className="absolute top-3.5 left-3.5 text-xs font-bold bg-white/95 border border-brand-200 text-brand-700 px-3 py-1 rounded-full shadow-sm">
                      {CATEGORY_LABELS[project.category] || project.category}
                    </span>
                  )}
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-bold text-slate-900 text-lg mb-2.5 group-hover:text-brand-600 transition-colors line-clamp-1">
                    {project.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 mb-6">
                    {project.shortDescription}
                  </p>
                  {project.results?.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-auto">
                      {project.results.slice(0, 2).map((r, idx) => (
                        <div
                          key={idx}
                          className="bg-brand-50 border border-brand-100 rounded-xl px-2.5 py-2 text-center min-w-0 transition-colors group-hover:bg-brand-100/60"
                        >
                          <p className="text-brand-700 font-bold text-sm truncate">{r.metric}</p>
                          <p className="text-slate-600 text-xs font-medium truncate">{r.label}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
