import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Bot, MessageSquare, Play, Workflow, Zap } from "lucide-react";
import { getProjectsFromDb, getServicesFromDb } from "@/lib/data";
import { CATEGORY_LABELS, isDirectVideoUrl } from "@/lib/utils";
import type { Metadata } from "next";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "AI Automations | n8n Workflows, AI Agents & Chatbots",
  description:
    "Explore CognitoByte's AI automation services and projects — n8n workflows, custom AI agents, and intelligent chatbots that save hours every week.",
  keywords: ["AI automations", "n8n workflows", "AI agents", "chatbot development", "business automation", "CognitoByte"],
  alternates: { canonical: "/automations" },
  openGraph: {
    title: "AI Automations | CognitoByte",
    description: "n8n workflows, custom AI agents, and intelligent chatbots that automate repetitive business tasks.",
    url: "/automations",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Automations | CognitoByte",
    description: "n8n workflows, custom AI agents, and intelligent chatbots that automate repetitive business tasks.",
  },
};

const AUTOMATION_CATEGORIES = ["n8n", "ai-agent", "chatbot", "workflow"];

const ICON_MAP: Record<string, React.ElementType> = {
  Zap,
  Bot,
  MessageSquare,
  Workflow,
};

export default async function AutomationsPage() {
  const [projects, services] = await Promise.all([getProjectsFromDb(), getServicesFromDb()]);

  const automationProjects = projects.filter(
    (p) => p.category !== "web-dev" || AUTOMATION_CATEGORIES.includes(p.category)
  );
  const automationServices = services.filter(
    (s) => !/web|site|frontend|fullstack|next\.?js/i.test(`${s.slug} ${s.title}`)
  );

  return (
    <div className="min-h-screen bg-[#eaf0fb] pt-28 pb-24">
      {/* Hero */}
      <section className="relative px-4 sm:px-6 lg:px-8 mb-20 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#8b6ff7]/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 text-brand-700 bg-[#5d7cfa]/20 border border-[#7b94ff]/35 text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-widest mb-6">
            <Workflow className="w-3.5 h-3.5" />
            AI Automations
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mb-6">
            n8n Workflows,{" "}
            <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              AI Agents &amp; Chatbots
            </span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
            Automate lead generation, customer support, social media, and repetitive operations with reliable AI systems that run 24/7.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/contact" className="btn-primary text-sm px-6 py-3.5">
              Automate My Business <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/web-dev" className="btn-secondary text-sm px-6 py-3.5">
              View Web Dev
            </Link>
          </div>
        </div>
      </section>

      {/* Automation Services */}
      {automationServices.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 mb-20">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-black text-slate-900 mb-8">Automation Services</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {automationServices.map((service) => {
                const IconComponent = ICON_MAP[service.icon] || Zap;
                return (
                  <Link
                    key={service.slug}
                    href={`/services/${service.slug}`}
                    className="bg-white border border-slate-200 rounded-2xl p-7 hover:border-[#6f8dff]/55 transition-all group"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#5d7cfa]/20 border border-[#7b94ff]/35 group-hover:bg-[#5d7cfa] flex items-center justify-center shrink-0 transition-colors">
                        <IconComponent className="w-6 h-6 text-brand-700 group-hover:text-brand-700 transition-colors" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-brand-700 transition-colors">
                          {service.title}
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed">{service.shortDescription}</p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Automation Projects */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900">Automation Projects</h2>
              <p className="text-slate-600 text-sm mt-2">
                {automationProjects.length} {automationProjects.length === 1 ? "project" : "projects"} in this category
              </p>
            </div>
            <Link href="/projects" className="text-brand-700 hover:text-brand-700 flex items-center gap-1.5 text-sm font-semibold">
              All Projects <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {automationProjects.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <p className="text-slate-600 mb-4">No automation projects added yet.</p>
              <Link href="/contact" className="btn-primary text-sm">
                Book a Free Call <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {automationProjects.map((project) => (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  className="group bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-[#6f8dff]/55 hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <div className="relative aspect-[16/9] bg-[#eaf0fb] overflow-hidden">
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
                    ) : {project.imageUrl ? (
                      <Image
                        src={project.imageUrl}
                        alt={project.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-900/80 to-[#1b2238]">
                        <div className="text-[#8ba5ff]/45 text-5xl font-black">{project.title[0]}</div>
                      </div>
                    )}
                    {project.videoUrl && !isDirectVideoUrl(project.videoUrl) && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <div className="w-12 h-12 rounded-full bg-[#eaf0fb]/70 border border-slate-300 flex items-center justify-center">
                          <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                        </div>
                      </div>
                    )}
                    {project.category && (
                      <div className="absolute top-3 left-3">
                        <span className="text-xs font-bold bg-[#eaf0fb]/80 text-brand-700 border border-[#7b94ff]/35 px-3 py-1 rounded-full">
                          {CATEGORY_LABELS[project.category] || project.category}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-slate-900 font-bold text-lg mb-2 group-hover:text-brand-700 transition-colors line-clamp-1">
                      {project.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 mb-5">
                      {project.shortDescription}
                    </p>
                    {project.results?.length > 0 && (
                      <div className="mt-auto grid grid-cols-2 gap-2">
                        {project.results.slice(0, 2).map((r: { metric: string; label: string }, i: number) => (
                          <div key={i} className="bg-[#5d7cfa]/15 border border-[#7b94ff]/25 rounded-xl px-2.5 py-2 text-center">
                            <p className="text-brand-700 font-bold text-sm truncate">{r.metric}</p>
                            <p className="text-slate-600 text-xs truncate">{r.label}</p>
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
    </div>
  );
}
