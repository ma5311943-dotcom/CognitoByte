import Link from "next/link";
import { ArrowRight, CheckCircle2, Zap } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

interface HeroData {
  headline: string;
  subheadline: string;
  ctaPrimary: string;
  ctaSecondary: string;
  image: string;
  stats: Array<{ value: string; label: string }>;
}

interface Props {
  hero: HeroData;
}

export function HeroSection({ hero }: Props) {
  return (
    <section className="relative min-h-[88vh] flex items-center pt-24 pb-16 overflow-hidden bg-[#eaf0fb]">
      <div className="absolute inset-0 dot-pattern opacity-70 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-brand-700 bg-brand-50 border border-brand-200 text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-widest mb-6 shadow-sm animate-fade-up">
              <span className="w-2 h-2 bg-emerald-500 rounded-full" />
              AI Automation Agency
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.08] tracking-tight text-slate-900 mb-6 animate-fade-up animate-delay-100">
              {hero.headline.split(" ").map((word, i) =>
                i >= 4 ? (
                  <span key={i} className="text-brand-600">
                    {word}{" "}
                  </span>
                ) : (
                  <span key={i}>{word} </span>
                ),
              )}
            </h1>

            <p className="text-base sm:text-lg text-slate-700 leading-relaxed mb-8 max-w-lg animate-fade-up animate-delay-200 font-normal">
              {hero.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-4 animate-fade-up animate-delay-300">
              <Link href="/projects" className="btn-primary text-sm px-6 py-3.5 group">
                {hero.ctaPrimary} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/pricing" className="btn-secondary text-sm px-6 py-3.5">
                {hero.ctaSecondary}
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-3.5 animate-fade-up animate-delay-400">
              <div className="flex -space-x-2">
                {["AI", "n8n", "API", "Bot"].map((tag) => (
                  <div
                    key={tag}
                    className="w-9 h-9 rounded-full border-2 border-[#eaf0fb] bg-brand-600 shadow-sm flex items-center justify-center text-[10px] font-bold text-white"
                  >
                    {tag}
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-600 font-medium">
                <span className="font-bold text-slate-900">50+ automations</span> built for forward-thinking clients
              </p>
            </div>
          </div>

          <div className="relative animate-fade-up animate-delay-200">
            {hero.image && (
              <div className="relative rounded-3xl p-2 bg-white border border-slate-200 shadow-xl">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-900">
                  <SafeImage
                    src={hero.image}
                    alt="CognitoByte Automation"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>

                {/* Floating card overlay */}
                <div className="absolute -bottom-5 -left-4 bg-white border border-slate-200 text-slate-900 p-4 rounded-2xl shadow-lg hidden sm:flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-sm">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Avg. Time Saved</p>
                    <p className="text-lg font-black text-slate-900">20+ hrs / week</p>
                  </div>
                </div>

                <div className="absolute -top-3.5 -right-3.5 bg-emerald-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Live Systems
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
