import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";

export function CtaSection() {
  return (
    <section className="relative py-20 px-4 bg-[#eaf0fb] overflow-hidden border-t border-slate-200">
      <div className="relative max-w-5xl mx-auto">
        <div className="relative rounded-3xl bg-white border border-slate-200 p-8 sm:p-14 lg:p-16 text-center shadow-lg">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Free Strategy Session</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 mb-5 leading-tight tracking-tight">
              Ready to{" "}
              <span className="text-brand-600">
                automate your business?
              </span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-base lg:text-lg max-w-xl mx-auto mb-10 leading-relaxed font-normal">
              Book a free 30-minute discovery call. We&apos;ll audit your current workflow and map out exactly which automations will save you 20+ hours a week.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="btn-primary inline-flex items-center gap-2 px-8 py-4 text-base font-bold"
              >
                <Calendar className="w-4 h-4 text-white" />
                <span>Book a Free Call</span>
              </Link>
              <Link
                href="/projects"
                className="btn-secondary inline-flex items-center gap-2 px-8 py-4 text-base font-semibold group"
              >
                <span>See Our Work</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
