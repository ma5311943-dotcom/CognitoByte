import Link from "next/link";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

interface ProductItem {
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
}

export function ProductsPreview({ products }: { products: ProductItem[] }) {
  if (!products?.length) return null;
  return (
    <section className="relative section-padding bg-[#eaf0fb] overflow-hidden border-t border-slate-200">
      <div className="relative container-tight">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="label-tag mb-4">Digital Assets</div>
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">Ready-to-Use Digital Assets</h2>
          </div>
          <Link href="/products" className="text-brand-600 hover:text-brand-700 flex items-center gap-1.5 text-sm font-semibold transition-all group shrink-0">
            Browse all assets <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mb-14 leading-relaxed">
          Premium AI prompts, automation templates, and digital products that let you skip the
          grunt work and ship faster — no setup headaches, instant access.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {products.map((product) => (
            <Link
              key={product.slug}
              href={`/products/${product.slug}`}
              className="card group rounded-2xl overflow-hidden hover:border-brand-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full bg-white border border-slate-200"
            >
              <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden shrink-0">
                <SafeImage
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  fallback={
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                      <div className="text-brand-300/60 text-4xl font-black">{product.name?.[0] || "C"}</div>
                    </div>
                  }
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 px-3 py-1 rounded-full uppercase tracking-wider truncate">
                    {product.category}
                  </span>
                  <span className="text-xl font-black font-mono text-slate-900 shrink-0">${product.price.toFixed(2)}</span>
                </div>
                <h3 className="text-slate-900 font-bold text-lg mb-2 group-hover:text-brand-600 transition-colors line-clamp-1">
                  {product.name}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 mb-6">{product.description}</p>
                <div className="mt-auto pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 group-hover:text-brand-700 transition-colors">
                    <ShoppingCart className="w-4 h-4 transition-transform group-hover:scale-110" /> View asset
                  </span>
                  <span className="text-xs text-slate-500 font-medium group-hover:text-brand-600 transition-colors flex items-center gap-1">
                    Instant access <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
