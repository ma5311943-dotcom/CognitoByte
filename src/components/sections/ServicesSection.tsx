import Link from "next/link";
import { ArrowRight, Zap, Bot, MessageSquare, Workflow, Brain, Settings } from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Zap, Bot, MessageSquare, Workflow, Brain, Settings,
};

export function ServicesSection({ services }: { services: any[] }) {
  return (
    <section className="relative section-padding bg-[#eaf0fb] overflow-hidden">
      <div className="relative container-tight">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="label-tag mb-4 mx-auto w-fit">What We Do</div>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4 max-w-3xl mx-auto tracking-tight">
            EVERYTHING YOU NEED TO{" "}
            <span className="text-brand-600">AUTOMATE AND SCALE</span>
          </h2>
          <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
            From simple task automation to full AI agent deployments — we build
            it all, end-to-end.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {services.map((service) => {
            const IconComponent = ICON_MAP[service.icon] || Zap;
            return (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="card p-8 group cursor-pointer bg-white border border-slate-200 hover:border-brand-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 rounded-2xl"
              >
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-brand-50 border border-brand-200 group-hover:bg-brand-600 group-hover:border-brand-600 flex items-center justify-center shrink-0 transition-all duration-300">
                    <IconComponent className="w-7 h-7 text-brand-600 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-brand-600 transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200 flex items-center text-brand-600 text-sm font-semibold transition-all duration-200 group-hover:translate-x-1">
                  Learn more <ArrowRight className="w-4 h-4 ml-1.5" />
                </div>
              </Link>
            );
          })}
        </div>
        <div className="text-center mt-12">
          <Link href="/services" className="btn-secondary shadow-sm">
            View All Services <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
