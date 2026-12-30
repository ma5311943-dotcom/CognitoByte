"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { addItem } from "@/store/cartSlice";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiFetch, getErrorMessage, isAbortError } from "@/lib/api-client";
import toast from "react-hot-toast";
import { ArrowLeft, ShoppingCart, Zap, Heart, Star, Send } from "lucide-react";

export interface ProductDetail {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
}

export interface Review {
  _id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface Props {
  product: ProductDetail;
  slug: string;
  initialReviews: Review[];
  initialAvgRating: number;
  initialReviewCount: number;
}

export function ProductDetailClient({
  product,
  slug,
  initialReviews,
  initialAvgRating,
  initialReviewCount,
}: Props) {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [inWishlist, setInWishlist] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [avgRating, setAvgRating] = useState(initialAvgRating);
  const [reviewCount, setReviewCount] = useState(initialReviewCount);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!user) {
      setInWishlist(false);
      return;
    }
    const controller = new AbortController();
    apiFetch<{ wishlist?: Array<{ _id: string }> }>("/api/wishlist", {
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;
        const exists = Array.isArray(data.wishlist)
          ? data.wishlist.some((item) => item._id === product._id)
          : false;
        setInWishlist(exists);
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          // Non-fatal check
        }
      });
    return () => controller.abort();
  }, [user, product._id]);

  const handleAddToCart = () => {
    dispatch(
      addItem({
        productId: product._id,
        name: product.name,
        price: product.price,
        slug: product.slug,
        imageUrl: product.imageUrl,
      })
    );
    toast.success("Added to cart!");
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.error("Please sign in to save items to your wishlist");
      return;
    }
    if (togglingWishlist) return;

    setTogglingWishlist(true);
    try {
      if (inWishlist) {
        await apiFetch(`/api/wishlist?productId=${encodeURIComponent(product._id)}`, {
          method: "DELETE",
        });
        setInWishlist(false);
        toast.success("Removed from wishlist");
      } else {
        await apiFetch("/api/wishlist", {
          method: "POST",
          body: JSON.stringify({ productId: product._id }),
        });
        setInWishlist(true);
        toast.success("Saved to wishlist!");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update wishlist"));
    } finally {
      setTogglingWishlist(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to leave a review");
      return;
    }
    if (!newComment.trim()) {
      toast.error("Review comment cannot be empty");
      return;
    }

    setSubmittingReview(true);
    try {
      const data = await apiFetch<{
        success?: boolean;
        rating?: number;
        count?: number;
        error?: string;
      }>(`/api/products/${slug}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating: newRating, comment: newComment.trim() }),
      });

      if (data.success) {
        toast.success("Review submitted!");
        setNewComment("");
        if (typeof data.rating === "number") setAvgRating(data.rating);
        if (typeof data.count === "number") setReviewCount(data.count);
        try {
          const revData = await apiFetch<{ reviews?: Review[] }>(`/api/products/${slug}/reviews`);
          setReviews(revData.reviews || []);
        } catch {
          // Keep optimistic rating/count even if refresh fails
        }
      } else {
        toast.error(data.error || "Failed to submit review");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to submit review"));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#eaf0fb] text-slate-900 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-brand-600 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to products
        </Link>

        {/* Product Details Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-lg">
          {product.imageUrl && (
            <div className="relative w-full h-64 sm:h-80 rounded-2xl overflow-hidden mb-6 border border-slate-200 bg-slate-100">
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {product.category}
                </span>
                <div className="flex items-center gap-1 text-amber-600 text-xs font-bold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {avgRating} ({reviewCount} reviews)
                </div>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-3 text-slate-900 tracking-tight">{product.name}</h1>
            </div>
            <div className="text-3xl font-black font-mono text-brand-600">
              ${product.price.toFixed(2)}
            </div>
          </div>

          <p className="text-slate-700 leading-relaxed mb-8">{product.description}</p>

          <div className="flex flex-wrap items-center gap-3">
            {user?.role !== "admin" && (
              <button type="button" onClick={handleAddToCart} className="btn-primary text-sm py-2.5 px-6 gap-2">
                <ShoppingCart className="w-4 h-4" /> Add to Cart
              </button>
            )}
            <button
              type="button"
              onClick={handleWishlistToggle}
              disabled={togglingWishlist}
              className={`p-2.5 px-4 rounded-xl border transition-all flex items-center gap-2 text-sm font-medium cursor-pointer disabled:opacity-60 ${
                inWishlist
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <Heart className={`w-5 h-5 ${inWishlist ? "fill-rose-500 text-rose-500" : ""}`} />
              {inWishlist ? "Saved in Wishlist" : "Save for Later"}
            </button>
          </div>

          <p className="flex items-center gap-2 text-xs text-slate-600 mt-6 pt-4 border-t border-slate-200">
            <Zap className="w-4 h-4 text-brand-600 shrink-0" /> Instant access after purchase — zero wait time, delivered directly to your account.
          </p>
        </div>

        {/* Customer Reviews Section */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Customer Reviews
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Verified reviews from real operators
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-amber-600 font-bold text-lg">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" /> {avgRating} / 5
              </div>
              <span className="text-xs text-slate-500">{reviewCount} total reviews</span>
            </div>
          </div>

          {/* Add Review Form */}
          {user ? (
            <form onSubmit={handleReviewSubmit} className="bg-slate-50 p-5 rounded-2xl space-y-3 border border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Write a Review</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600">Rating:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= newRating ? "text-amber-400 fill-amber-400" : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                required
                rows={3}
                placeholder="Share your experience with this automation template..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full p-3 text-sm rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 focus:outline-none"
              />
              <div className="flex justify-end">
                <button type="submit" disabled={submittingReview} className="btn-primary text-xs py-2 px-4 gap-1.5 disabled:opacity-60">
                  <Send className="w-3.5 h-3.5" /> {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 bg-slate-50 rounded-2xl text-center text-xs text-slate-600 border border-slate-200">
              Please <Link href={`/login?redirect=${encodeURIComponent(`/products/${slug}`)}`} className="text-brand-600 underline font-semibold">Sign In</Link> to post a review.
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-4 divide-y divide-slate-100">
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-600 py-2">No customer reviews yet. Be the first to leave a review!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="pt-4 first:pt-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900">{rev.userName}</span>
                    <span className="text-[11px] text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= rev.rating ? "text-amber-400 fill-amber-400" : "text-slate-200"}`} />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 pt-1">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
