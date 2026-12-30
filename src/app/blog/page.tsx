import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock, PenLine, Sparkles, ArrowRight, Zap } from "lucide-react";
import { getBlogPosts } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import BlogSortSelect from "@/components/blog/BlogSortSelect";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog",
  description: "Automation tips, AI insights, and case studies from CognitoByte.",
  alternates: {
    canonical: "/blog",
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  automation: "bg-blue-50 text-blue-700 border border-blue-200",
  ai: "bg-purple-50 text-purple-700 border border-purple-200",
  "case-study": "bg-emerald-50 text-emerald-700 border border-emerald-200",
  tutorial: "bg-amber-50 text-amber-700 border border-amber-200",
  news: "bg-slate-100 text-slate-700 border border-slate-200",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: { sort?: string };
}) {
  const sort = searchParams.sort === "old" ? "old" : "new";
  const data = await getBlogPosts(sort);

  return (
    <div className="pt-20 bg-[#eaf0fb] text-slate-900 min-h-screen">
      {/* Header */}
      <section className="relative py-24 px-4 border-b border-slate-200 text-center overflow-hidden">
        <div className="relative max-w-3xl mx-auto">
          <div className="label-tag mb-6 mx-auto w-fit">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>Knowledge Base &amp; Insights</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 mb-4 tracking-tight">
            Automation Insights
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 max-w-xl mx-auto leading-relaxed">
            Architectural guides, production tips, and case studies on AI automation and n8n pipelines.
          </p>
        </div>
      </section>

      <section className="section-padding bg-[#dfe8fa]">
        <div className="container-tight">
          {data.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border border-slate-200 shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-center mb-6">
                <PenLine className="w-8 h-8 text-brand-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Articles Coming Soon
              </h2>
              <p className="text-slate-600 max-w-sm mb-8 text-sm">
                We&apos;re publishing deep-dive technical tutorials and ROI playbooks. Check back shortly!
              </p>
              <Link href="/contact" className="btn-primary">
                <span>Get Notified When We Publish</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-8">
                <p className="text-sm font-semibold text-slate-600">
                  {data.length} {data.length === 1 ? "article" : "articles"} published
                </p>
                <BlogSortSelect value={sort} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {data.map((post: any) => (
                  <Link
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden group hover:border-brand-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full shadow-sm"
                  >
                    <div className="relative aspect-video bg-slate-100 overflow-hidden shrink-0">
                      <SafeImage
                        src={post.imageUrl}
                        alt={post.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        fallback={
                          <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
                            <Zap className="w-10 h-10 text-brand-400" />
                          </div>
                        }
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        {post.category && (
                          <span
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                              CATEGORY_COLORS[post.category] || "bg-slate-100 text-slate-700 border border-slate-200"
                            }`}
                          >
                            {post.category}
                          </span>
                        )}
                        {post.readTime && (
                          <span className="text-xs text-slate-600 font-medium flex items-center gap-1 ml-auto">
                            <Clock className="w-3.5 h-3.5 text-slate-500" /> {post.readTime}
                          </span>
                        )}
                      </div>
                      <h2 className="font-bold text-slate-900 text-lg mb-2 group-hover:text-brand-600 transition-colors line-clamp-2">
                        {post.title}
                      </h2>
                      <p className="text-slate-600 text-sm leading-relaxed line-clamp-3 mb-5">
                        {post.excerpt}
                      </p>
                      {post.publishedAt && (
                        <div className="mt-auto pt-4 border-t border-slate-200 flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          {formatDate(post.publishedAt)}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
