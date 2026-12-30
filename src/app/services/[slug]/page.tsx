import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { getServiceBySlugFromDb } from "@/lib/data";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

const BASE_URL = "https://cognitobyte.com";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getServiceBySlugFromDb(params.slug);
  const title = service?.title || "Service";
  const description = service?.shortDescription || "";
  const images = service?.imageUrl ? [{ url: service.imageUrl, alt: service.title }] : [];
  return {
    title,
    description,
    alternates: {
      canonical: `/services/${params.slug}`,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/services/${params.slug}`,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: service?.imageUrl ? [service.imageUrl] : [],
    },
  };
}

export default async function ServicePage({ params }: Props) {
  const service = await getServiceBySlugFromDb(params.slug);
  if (!service) notFound();

  const serviceUrl = `${BASE_URL}/services/${params.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: service.title,
        description: service.shortDescription || service.description || "",
        url: serviceUrl,
        serviceType: service.title,
        image: service.imageUrl || undefined,
        provider: {
          "@type": "Organization",
          "@id": `${BASE_URL}/#organization`,
          name: "CognitoByte",
          url: BASE_URL,
        },
        areaServed: "Worldwide",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Services", item: `${BASE_URL}/services` },
          { "@type": "ListItem", position: 3, name: service.title, item: serviceUrl },
        ],
      },
    ],
  };

  return (
    <div className="pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="bg-[#dfe8fa] py-20 px-4 border-b border-slate-200">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-brand-600 transition-colors text-sm mb-8"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Services
          </Link>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight">
            {service.title}
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl leading-relaxed">
            {service.shortDescription}
          </p>
        </div>
      </section>

      <section className="section-padding bg-[#eaf0fb] text-slate-900">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              {service.imageUrl && (
                <div className="relative aspect-video rounded-3xl overflow-hidden mb-10 shadow-lg border border-slate-200 bg-white">
                  <SafeImage
                    src={service.imageUrl}
                    alt={service.title}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              {service.description && (
                <div className="bg-white border border-slate-200 rounded-2xl p-7 prose-custom mb-8">
                  {service.description.split("\n\n").map((p: string, i: number) => (
                    <p key={i} className="text-slate-700 leading-relaxed mb-4 last:mb-0 text-base sm:text-lg">{p}</p>
                  ))}
                </div>
              )}

              {service.process?.length > 0 && (
                <div className="card p-8 bg-white border border-slate-200 rounded-2xl mb-8">
                  <h3 className="text-2xl font-bold text-slate-900 mb-6">Our Process</h3>
                  <div className="space-y-6">
                    {service.process.map((step: any, i: number) => (
                      <div key={i} className="flex gap-4 items-start">
                        <div className="w-10 h-10 rounded-full bg-brand-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">
                          {i + 1}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-base mb-1">{step.title}</h4>
                          <p className="text-slate-600 text-sm leading-relaxed">{step.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {service.features?.length > 0 && (
                <div className="card p-6 bg-white border border-slate-200 rounded-2xl">
                  <h3 className="font-bold text-slate-900 mb-4 text-sm uppercase tracking-wider">What&apos;s Included</h3>
                  <ul className="space-y-3">
                    {service.features.map((f: string, i: number) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-dark-950 rounded-2xl p-6 text-white shadow-lg border border-slate-800">
                <h3 className="font-black text-lg mb-2 text-white">Ready to get started?</h3>
                <p className="text-slate-300 text-sm mb-5 leading-relaxed">
                  Book a free discovery call and we&apos;ll scope your project.
                </p>
                <Link
                  href="/contact"
                  className="btn-primary inline-flex items-center gap-2 text-sm py-3 w-full justify-center"
                >
                  Book Free Call <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
