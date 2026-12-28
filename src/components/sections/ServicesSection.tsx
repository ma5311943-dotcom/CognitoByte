import Link from "next/link";
import { ArrowRight, Zap, Bot, MessageSquare, Workflow, Brain, Settings } from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Zap, Bot, MessageSquare, Workflow, Brain, Settings,
};

export function ServicesSection({ services }: { services: any[] }) {
  return (
    <section className="relative section-padding bg-[#121626] overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[#5d7cfa]/15 rounded-full blur-[130px] pointer-events-none" />

      <div className="relative container-tight">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="label-tag text-indigo-200 bg-[#5d7cfa]/20 border-[#7b94ff]/35 mb-4 mx-auto w-fit">What We Do</div>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 max-w-3xl mx-auto tracking-tight">
            EVERYTHING YOU NEED TO{" "}
            <span className="bg-gradient-to-r from-[#7b98ff] via-indigo-200 to-[#b097ff] bg-clip-text text-transparent">AUTOMATE AND SCALE</span>
          </h2>
          <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto leading-relaxed">
            From simple task automation to full AI agent deployments — we build
            it all, end-to-end.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {services.map((service, i) => {
            const IconComponent = ICON_MAP[service.icon] || Zap;
            return (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="card p-8 group cursor-pointer bg-[#1b2238]/85 border border-white/[0.12] hover:border-[#6f8dff]/55 hover:shadow-[0_0_32px_rgba(93,124,250,0.22)] hover:-translate-y-1.5 transition-all duration-300 rounded-3xl"
              >
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-[#5d7cfa]/20 border border-[#7b94ff]/35 group-hover:bg-[#5d7cfa] flex items-center justify-center shrink-0 transition-all duration-300 group-hover:shadow-[0_0_25px_rgba(93,124,250,0.45)]">
                    <IconComponent className="w-7 h-7 text-indigo-200 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-200 transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center text-[#8ba5ff] text-sm font-semibold opacity-85 group-hover:opacity-100 transition-all duration-200 translate-x-0 group-hover:translate-x-1">
                  Learn more <ArrowRight className="w-4 h-4 ml-1.5" />
                </div>
              </Link>
            );
          })}
        </div>
        <div className="text-center mt-12">
          <Link href="/services" className="btn-secondary bg-white/[0.12] hover:bg-white/[0.2] border-white/25 shadow-lg">
            View All Services <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
