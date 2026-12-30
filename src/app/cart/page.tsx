"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { removeItem, updateQuantity, clearCart } from "@/store/cartSlice";
import type { RootState } from "@/store/store";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiFetch, getErrorMessage, isAbortError } from "@/lib/api-client";
import toast from "react-hot-toast";
import { Minus, Plus, Trash2, ShoppingCart, ArrowLeft, ShoppingBag, Zap, Loader2 } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [whatsapp, setWhatsapp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const items = useSelector((s: RootState) => s.cart.items);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch<{ whatsapp?: string }>("/api/orders/config", { signal: controller.signal })
      .then((d) => {
        if (!controller.signal.aborted && d?.whatsapp) {
          setWhatsapp(d.whatsapp);
        }
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          // Optional config; handled cleanly on checkout
        }
      });
    return () => controller.abort();
  }, []);

  const handleCheckout = async () => {
    if (submitting || items.length === 0) return;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent("/cart")}`);
      return;
    }

    const phone = whatsapp.replace(/[^0-9]/g, "");
    const orderItems = items
      .map((i, idx) => `${idx + 1}. ${i.name}\n      Qty: ${i.quantity}   Price: $${(i.price * i.quantity).toFixed(2)}`)
      .join("\n");
    const orderText = [
      "*NEW ORDER — CognitoByte*",
      "--------------------------------",
      orderItems,
      "--------------------------------",
      `*Total: $${subtotal.toFixed(2)}*`,
    ].join("\n");

    // Open WhatsApp synchronously (before await) so popup blockers don't block it.
    if (phone) {
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(orderText)}`, "_blank");
    } else {
      toast.error("WhatsApp number is not configured.");
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({ items }),
      });
      toast.success("Order sent! We'll confirm on WhatsApp.");
      dispatch(clearCart());
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to send order. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#eaf0fb] text-slate-900 min-h-screen">
        <div className="max-w-2xl mx-auto text-center py-16 bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-8 h-8 text-brand-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mb-2 text-slate-900">Your cart is empty</h1>
          <p className="text-slate-600 mb-8 text-sm sm:text-base">
            Explore our enterprise digital assets, automation templates, and agent systems.
          </p>
          <Link href="/products" className="btn-primary">
            Browse Digital Assets
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#eaf0fb] text-slate-900 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2 tracking-tight">
            <ShoppingCart className="w-6 h-6 text-brand-600" /> Your Shopping Cart
          </h1>
          <span className="text-xs sm:text-sm text-slate-600 font-medium">{count} {count === 1 ? "item" : "items"}</span>
        </div>

        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.productId}
              className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4 hover:border-brand-300 transition-all shadow-sm"
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-6 h-6 text-slate-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.slug}`}
                  className="font-bold text-slate-900 hover:text-brand-600 truncate block transition-colors"
                >
                  {item.name}
                </Link>
                <p className="text-xs sm:text-sm text-brand-600 font-mono font-semibold mt-0.5">${item.price.toFixed(2)} each</p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => dispatch(updateQuantity({ productId: item.productId, quantity: item.quantity - 1 }))}
                    className="p-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs sm:text-sm font-semibold w-6 text-center text-slate-900">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => dispatch(updateQuantity({ productId: item.productId, quantity: item.quantity + 1 }))}
                    className="p-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-end gap-3 shrink-0">
                <span className="font-bold font-mono text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
                <button
                  type="button"
                  onClick={() => dispatch(removeItem(item.productId))}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 mt-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-slate-600 font-medium">Subtotal</span>
            <span className="text-2xl font-black font-mono text-brand-600">
              ${subtotal.toFixed(2)}
            </span>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-slate-600 mb-6">
            <Zap className="w-3.5 h-3.5 text-brand-600" /> Digital assets are unlocked in your account instantly upon checkout.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCheckout}
              disabled={submitting}
              className="btn-primary text-sm py-2.5 px-6 justify-center disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                </>
              ) : (
                "Proceed to Checkout"
              )}
            </button>
            <button
              type="button"
              onClick={() => dispatch(clearCart())}
              disabled={submitting}
              className="btn-secondary text-sm py-2.5 px-6 justify-center disabled:opacity-60"
            >
              Clear Cart
            </button>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-200">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-brand-600 transition-colors group font-medium"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
