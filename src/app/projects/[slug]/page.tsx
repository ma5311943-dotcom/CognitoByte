import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Tag } from "lucide-react";
import { getProjectBySlugFromDb } from "@/lib/data";
import { getYouTubeEmbedUrl, isDirectVideoUrl, formatDate, CATEGORY_LABELS } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

const BASE_URL = "https://cognitobyte.com";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProjectBySlugFromDb(params.slug);
  const title = project?.title || "Project";
  const description = project?.shortDescription || "";
  const images = project?.imageUrl
    ? [{ url: project.imageUrl, alt: project.title }]
    : [];
  return {
    title,
    description,
    alternates: {
      canonical: `/projects/${params.slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/projects/${params.slug}`,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: project?.imageUrl ? [project.imageUrl] : [],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProjectBySlugFromDb(params.slug);
  if (!project) notFound();

  const projectUrl = `${BASE_URL}/projects/${params.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: project.title,
        description: project.shortDescription || project.description || "",
        url: projectUrl,
        image: project.imageUrl || undefined,
        datePublished: project.publishedAt || undefined,
        keywords: project.tags?.length ? project.tags.join(", ") : undefined,
        creator: {
          "@type": "Organization",
          "@id": `${BASE_URL}/#organization`,
          name: "CognitoByte",
          url: BASE_URL,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${BASE_URL}/projects` },
          { "@type": "ListItem", position: 3, name: project.title, item: projectUrl },
        ],
      },
    ],
  };

  const videoEmbedUrl = project.videoUrl
    ? getYouTubeEmbedUrl(project.videoUrl)
    : null;
  const isDirectVideo = project.videoUrl ? isDirectVideoUrl(project.videoUrl) : false;

  return (
    <div className="pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative bg-[#dfe8fa] py-20 px-4 overflow-hidden border-b border-slate-200">
        <div className="relative max-w-4xl mx-auto">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-brand-600 text-sm mb-8 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Projects
          </Link>

          {project.category && (
            <span className="inline-block text-xs font-bold bg-brand-600 text-white px-3.5 py-1 rounded-full mb-4 shadow-sm">
              {CATEGORY_LABELS[project.category] || project.category}
            </span>
          )}

          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight leading-tight">
            {project.title}
          </h1>
          <p className="text-xl text-slate-700 max-w-2xl mb-6 leading-relaxed">
            {project.shortDescription}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 font-medium">
            {project.client && (
              <span>
                Client: <span className="text-slate-900 font-semibold">{project.client}</span>
              </span>
            )}
            {project.publishedAt && (
              <span>• {formatDate(project.publishedAt)}</span>
            )}
          </div>
        </div>
      </section>

      {project.results?.length > 0 && (
        <div className="bg-white border-b border-slate-200 shadow-sm">
          <div className="max-w-4xl mx-auto px-4 py-8">
            <div className={`grid gap-6 text-center divide-x divide-slate-200 ${project.results.length <= 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"}`}>
              {project.results.map((r: any, i: number) => (
                <div key={i} className="px-3 min-w-0">
                  <p className="text-2xl sm:text-3xl font-black text-brand-600 tracking-tight break-words">{r.metric}</p>
                  <p className="text-slate-600 text-xs sm:text-sm font-medium mt-1">{r.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <section className="section-padding bg-[#eaf0fb] text-slate-800">
        <div className="max-w-4xl mx-auto">
          {project.imageUrl && !videoEmbedUrl && !isDirectVideo && (
            <div className="relative aspect-video rounded-3xl overflow-hidden mb-12 shadow-lg border border-slate-200 bg-white">
              <SafeImage
                src={project.imageUrl}
                alt={project.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          {videoEmbedUrl && (
            <div className="relative aspect-video rounded-3xl overflow-hidden mb-12 shadow-lg border border-slate-200 bg-slate-900">
              <iframe
                src={videoEmbedUrl}
                title={project.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          )}

          {isDirectVideo && (
            <div className="relative aspect-video rounded-3xl overflow-hidden mb-12 shadow-lg bg-slate-900 border border-slate-200">
              <video
                src={project.videoUrl}
                autoPlay
                loop
                controls
                playsInline
                poster={project.imageUrl || undefined}
                className="absolute inset-0 w-full h-full object-contain"
              />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-8">
              {project.challenges && (
                <div className="card p-7 bg-white border border-slate-200 rounded-2xl">
                  <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> The Challenge
                  </h2>
                  <p className="text-slate-700 leading-relaxed text-sm sm:text-base">{project.challenges}</p>
                </div>
              )}
              {project.solution && (
                <div className="card p-7 bg-white border border-slate-200 rounded-2xl">
                  <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Our Solution
                  </h2>
                  <p className="text-slate-700 leading-relaxed text-sm sm:text-base">{project.solution}</p>
                </div>
              )}
              {project.description && (
                <div className="bg-white border border-slate-200 rounded-2xl p-7 prose-custom">
                  {project.description.split("\n\n").map((p: string, i: number) => (
                    <p key={i} className="text-slate-700 leading-relaxed mb-4 last:mb-0 text-base">{p}</p>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              {project.tags?.length > 0 && (
                <div className="card p-6 bg-white border border-slate-200 rounded-2xl">
                  <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <Tag className="w-4 h-4 text-brand-600" /> Tech Stack
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag: string, i: number) => (
                      <span key={i} className="bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold px-3 py-1.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-dark-950 rounded-2xl p-6 text-white shadow-lg border border-slate-800">
                <h3 className="font-black text-lg mb-2 text-white">Want similar results?</h3>
                <p className="text-slate-300 text-sm mb-5 leading-relaxed">
                  Let&apos;s talk about your automation needs and how we can replicate this for you.
                </p>
                <Link href="/contact" className="btn-primary inline-flex w-full justify-center text-sm py-3">
                  Start a Project
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
