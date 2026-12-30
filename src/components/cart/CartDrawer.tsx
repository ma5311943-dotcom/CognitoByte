"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { removeItem, updateQuantity, clearCart } from "@/store/cartSlice";
import type { RootState } from "@/store/store";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiFetch, getErrorMessage } from "@/lib/api-client";
import toast from "react-hot-toast";
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag, Check } from "lucide-react";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const items = useSelector((s: RootState) => s.cart.items);

  const [couponCode, setCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCode, setAppliedCode] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const rawSubtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const finalTotal = Math.max(0, rawSubtotal - discountAmount);
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  // Close drawer with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Clear applied coupon if cart becomes empty or subtotal changes below discount
  useEffect(() => {
    if (items.length === 0 && (appliedCode || discountAmount > 0)) {
      setAppliedCode("");
      setDiscountAmount(0);
    }
  }, [items.length, appliedCode, discountAmount]);

  if (!isOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim();
    if (!code) return;
    setValidatingCoupon(true);
    try {
      const data = await apiFetch<{
        success?: boolean;
        discountAmount?: number;
        code?: string;
        error?: string;
      }>("/api/coupons/validate", {
        method: "POST",
        body: JSON.stringify({ code, subtotal: rawSubtotal }),
      });

      if (data.success && typeof data.discountAmount === "number" && data.code) {
        setDiscountAmount(data.discountAmount);
        setAppliedCode(data.code);
        toast.success(`Coupon ${data.code} applied! (-$${data.discountAmount.toFixed(2)})`);
      } else {
        toast.error(data.error || "Invalid coupon code");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to validate coupon code"));
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleClearCoupon = () => {
    setAppliedCode("");
    setDiscountAmount(0);
    setCouponCode("");
  };

  const handleCheckout = () => {
    onClose();
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent("/cart")}`);
      return;
    }
    router.push("/cart");
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        className="fixed inset-y-0 right-0 z-50 w-[90vw] max-w-sm bg-white shadow-2xl flex flex-col border-l border-slate-200 text-slate-900 animate-slide-in-right"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base leading-tight">Your Cart</h2>
              <span className="text-xs text-slate-500 font-medium">
                {totalCount} {totalCount === 1 ? "item" : "items"} selected
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 active:scale-95 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center mb-4">
              <ShoppingBag className="w-8 h-8 text-brand-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">Your cart is empty</h3>
            <p className="text-sm text-slate-600 mb-6 max-w-xs">
              Explore our digital assets and production workflows to get started.
            </p>
            <Link href="/products" onClick={onClose} className="btn-primary text-sm py-2.5 px-5">
              Browse Digital Assets
            </Link>
          </div>
        ) : (
          <>
            {/* Items list */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 divide-y divide-slate-100 scrollbar-thin">
              {items.map((item) => (
                <div key={item.productId} className="pt-4 first:pt-0 flex gap-3">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-6 h-6 text-slate-400" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={onClose}
                      className="font-semibold text-sm text-slate-900 hover:text-brand-600 truncate block transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-brand-600 font-mono font-semibold mt-0.5">
                      ${item.price.toFixed(2)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            updateQuantity({
                              productId: item.productId,
                              quantity: item.quantity - 1,
                            })
                          )
                        }
                        aria-label="Decrease quantity"
                        className="p-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-semibold w-5 text-center text-slate-900">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            updateQuantity({
                              productId: item.productId,
                              quantity: item.quantity + 1,
                            })
                          )
                        }
                        aria-label="Increase quantity"
                        className="p-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-end justify-between shrink-0">
                    <span className="font-bold text-sm font-mono text-slate-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => dispatch(removeItem(item.productId))}
                      aria-label={`Remove ${item.name}`}
                      className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 space-y-3">
              {/* Coupon code form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon Code"
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={validatingCoupon || !couponCode.trim()}
                  className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-50"
                >
                  {validatingCoupon ? "..." : "Apply"}
                </button>
              </form>

              {appliedCode && (
                <div className="flex items-center justify-between text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-200">
                  <span className="flex items-center gap-1 font-semibold">
                    <Check className="w-3.5 h-3.5" /> Code: {appliedCode} (-${discountAmount.toFixed(2)})
                  </span>
                  <button
                    type="button"
                    onClick={handleClearCoupon}
                    className="text-emerald-700 hover:text-emerald-900 font-semibold underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Totals */}
              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono font-semibold text-slate-900">${rawSubtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span className="font-mono font-semibold">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total</span>
                  <span className="font-mono text-brand-600">${finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full btn-primary justify-center text-sm py-2.5 gap-2"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
                <div className="flex gap-2">
                  <Link
                    href="/cart"
                    onClick={onClose}
                    className="flex-1 btn-secondary justify-center text-xs py-2 text-center"
                  >
                    View Full Cart
                  </Link>
                  <button
                    type="button"
                    onClick={() => dispatch(clearCart())}
                    className="px-3 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
