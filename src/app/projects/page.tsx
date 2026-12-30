import type { Metadata } from "next";
import { getProjectsFromDb } from "@/lib/data";
import { ProjectsGrid } from "./ProjectsGrid";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
  description: "Portfolio of AI automation projects built by CognitoByte.",
  alternates: {
    canonical: "/projects",
  },
};

export default async function ProjectsPage() {
  const projects = await getProjectsFromDb();
  return (
    <div className="pt-16">
      <section className="relative bg-[#dfe8fa] py-24 px-4 overflow-hidden border-b border-slate-200">
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="label-tag mb-6 mx-auto w-fit">
            Portfolio &amp; Case Studies
          </div>
          <h1 className="text-5xl sm:text-6xl font-black text-slate-900 mb-5 tracking-tight">
            Our Work
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Real automations. Real results. Browse our case studies and see what&apos;s possible for your business.
          </p>
        </div>
      </section>
      {projects.length ? (
        <ProjectsGrid projects={projects} />
      ) : (
        <div className="py-24 px-4 bg-[#eaf0fb]">
          <p className="max-w-xl mx-auto py-16 text-center text-slate-600 bg-white rounded-2xl border border-slate-200 shadow-sm">
            Data is currently unavailable. Please try again later.
          </p>
        </div>
      )}
    </div>
  );
}
