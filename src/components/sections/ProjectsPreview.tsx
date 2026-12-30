import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { CATEGORY_LABELS, isDirectVideoUrl } from "@/lib/utils";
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

export function ProjectsPreview({ projects }: { projects: ProjectItem[] }) {
  if (!projects?.length) return null;
  return (
    <section className="relative section-padding bg-[#dfe8fa] overflow-hidden border-t border-slate-200">
      <div className="relative container-tight">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
          <div>
            <div className="label-tag mb-4">Our Work</div>
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">Recent Projects</h2>
          </div>
          <Link href="/projects" className="text-brand-600 hover:text-brand-700 flex items-center gap-1.5 text-sm font-semibold transition-all group shrink-0">
            View all projects <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {projects.map((project) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-brand-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full shadow-sm"
            >
              <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden shrink-0">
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
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                        <div className="text-brand-300/60 text-5xl font-black">{project.title?.[0] || "C"}</div>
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
                  <div className="absolute top-3.5 left-3.5">
                    <span className="text-xs font-bold bg-white/95 text-brand-700 border border-brand-200 px-3 py-1 rounded-full shadow-sm">
                      {CATEGORY_LABELS[project.category] || project.category}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-slate-900 font-bold text-lg mb-2.5 group-hover:text-brand-600 transition-colors line-clamp-1">
                  {project.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 mb-6">
                  {project.shortDescription}
                </p>
                {project.results?.length > 0 && (
                  <div className="mt-auto grid grid-cols-2 gap-2">
                    {project.results.slice(0, 2).map((r, i) => (
                      <div key={i} className="bg-brand-50 border border-brand-100 rounded-xl px-2.5 py-2 text-center min-w-0 transition-colors group-hover:bg-brand-100/60">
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
      </div>
    </section>
  );
}
