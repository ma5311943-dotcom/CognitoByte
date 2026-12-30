"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { addItem } from "@/store/cartSlice";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiFetch, getErrorMessage, isAbortError } from "@/lib/api-client";
import { ErrorRetryBox } from "@/components/ui/FetchState";
import toast from "react-hot-toast";
import { Heart, ShoppingCart, Trash2, ArrowLeft } from "lucide-react";

interface ProductItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
}

export default function WishlistPage() {
  const dispatch = useDispatch();
  const { user, loading: authLoading } = useAuth();
  const [wishlist, setWishlist] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const fetchWishlist = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ wishlist?: ProductItem[] }>("/api/wishlist", { signal });
      if (!signal?.aborted) {
        setWishlist(data.wishlist || []);
      }
    } catch (err) {
      if (isAbortError(err)) return;
      const msg = getErrorMessage(err, "Failed to load wishlist");
      setError(msg);
      toast.error(msg);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    fetchWishlist(controller.signal);
    return () => controller.abort();
  }, [authLoading, user, fetchWishlist]);

  const handleRemove = async (productId: string) => {
    if (removingId) return;
    setRemovingId(productId);
    try {
      await apiFetch(`/api/wishlist?productId=${encodeURIComponent(productId)}`, {
        method: "DELETE",
      });
      setWishlist((prev) => prev.filter((item) => item._id !== productId));
      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to remove item"));
    } finally {
      setRemovingId(null);
    }
  };

  const handleAddToCart = (product: ProductItem) => {
    dispatch(
      addItem({
        productId: product._id,
        name: product.name,
        price: product.price,
        slug: product.slug,
        imageUrl: product.imageUrl,
      })
    );
    toast.success(`${product.name} added to cart!`);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#eaf0fb] pt-28 pb-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="h-8 bg-white rounded-xl w-56 mb-8 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-2xl p-4 h-72 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#eaf0fb] pt-28 pb-20 px-4">
        <div className="max-w-md mx-auto text-center bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-rose-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Please Sign In</h1>
          <p className="text-sm text-slate-600 mb-6">
            You need to be logged in to view and manage your saved wishlist products.
          </p>
          <Link href="/login?redirect=/wishlist" className="btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#eaf0fb] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <Heart className="w-7 h-7 text-rose-500 fill-rose-500" /> Saved Wishlist
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {wishlist.length} {wishlist.length === 1 ? "saved asset" : "saved assets"}
            </p>
          </div>
          <Link href="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
            <ArrowLeft className="w-4 h-4" /> Continue Browsing
          </Link>
        </div>

        {error ? (
          <ErrorRetryBox title="Could not load wishlist" message={error} onRetry={() => fetchWishlist()} />
        ) : wishlist.length === 0 ? (
          <div className="card p-12 text-center max-w-md mx-auto bg-white">
            <Heart className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">Your wishlist is empty</h3>
            <p className="text-sm text-slate-600 mb-6">
              Click the heart icon on any product to save items for later.
            </p>
            <Link href="/products" className="btn-primary">
              Browse Digital Assets
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((product) => (
              <div key={product._id} className="card p-4 flex flex-col justify-between bg-white">
                <div>
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-44 object-cover rounded-xl border border-slate-200 mb-4"
                    />
                  ) : (
                    <div className="w-full h-44 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mb-4">
                      <Heart className="w-8 h-8 text-slate-400" />
                    </div>
                  )}
                  <span className="text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-200 px-2.5 py-1 rounded-full">
                    {product.category}
                  </span>
                  <Link href={`/products/${product.slug}`} className="block font-bold text-slate-900 text-lg mt-2 line-clamp-1 hover:text-brand-600">
                    {product.name}
                  </Link>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xl font-bold font-mono text-slate-900">
                    ${product.price.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRemove(product._id)}
                      disabled={removingId === product._id}
                      className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      title="Remove from wishlist"
                      aria-label={`Remove ${product.name} from wishlist`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="btn-primary text-xs py-2 px-3 gap-1.5"
                    >
                      <ShoppingCart className="w-4 h-4" /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
