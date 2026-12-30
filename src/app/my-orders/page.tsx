"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiFetch, getErrorMessage, isAbortError } from "@/lib/api-client";
import { ErrorRetryBox } from "@/components/ui/FetchState";
import { Download, Package, ShoppingBag } from "lucide-react";

interface OrderItem {
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  fileUrl?: string;
  slug?: string;
}

interface OrderData {
  _id: string;
  items: OrderItem[];
  total: number;
  status: "pending" | "processing" | "completed" | "delivered" | "cancelled";
  createdAt: string;
}

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ orders?: OrderData[] }>("/api/orders/mine", { signal });
      if (!signal?.aborted) {
        setOrders(data?.orders || []);
      }
    } catch (err) {
      if (isAbortError(err)) return;
      setOrders([]);
      setError(getErrorMessage(err, "Failed to load your orders."));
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
    loadOrders(controller.signal);
    return () => controller.abort();
  }, [authLoading, user, loadOrders]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#eaf0fb] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="h-8 w-44 bg-white rounded-xl animate-pulse" />
          {[1, 2].map((n) => (
            <div key={n} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 animate-pulse">
              <div className="h-4 w-1/3 bg-slate-200 rounded" />
              <div className="h-16 bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#eaf0fb] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto text-center bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-brand-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Please Sign In</h1>
          <p className="text-sm text-slate-600 mb-6">
            Sign in to view your order history and download your purchased digital assets.
          </p>
          <Link href="/login?redirect=/my-orders" className="btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#eaf0fb] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto">
          <ErrorRetryBox title="Could not load orders" message={error} onRetry={() => loadOrders()} />
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-[#eaf0fb] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center bg-white border border-slate-200 rounded-3xl p-10 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-center mx-auto mb-6">
            <Package className="w-8 h-8 text-brand-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">No orders yet</h1>
          <p className="text-slate-600 mb-6">When you buy a digital asset, your orders will appear here.</p>
          <Link href="/products" className="btn-primary">Browse Digital Assets</Link>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
      case "delivered":
        return <span className="text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">Completed</span>;
      case "processing":
        return <span className="text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">Processing</span>;
      case "cancelled":
        return <span className="text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">Cancelled</span>;
      case "pending":
      default:
        return <span className="text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">Pending</span>;
    }
  };

  return (
    <div className="min-h-screen bg-[#eaf0fb] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Package className="w-6 h-6 text-brand-600" />
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Orders</h1>
        </div>

        <div className="space-y-4">
          {orders.map((order) => {
            const isFinished = order.status === "completed" || order.status === "delivered";
            return (
              <div key={order._id} className="card p-5 bg-white">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-xs text-slate-600 font-mono">
                    Order #{order._id.slice(-6)} · {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                  {getStatusBadge(order.status)}
                </div>
                <div className="space-y-3">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-4">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0" />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                          <ShoppingBag className="w-6 h-6 text-slate-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{item.name}</p>
                        <p className="text-sm text-slate-600">Qty {item.quantity} · ${item.price.toFixed(2)}</p>
                      </div>
                      {isFinished ? (
                        item.fileUrl ? (
                          <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs py-1.5 px-3 shrink-0">
                            <Download className="w-3.5 h-3.5" /> Download
                          </a>
                        ) : (
                          <span className="text-xs text-slate-500 shrink-0">No file</span>
                        )
                      ) : order.status === "cancelled" ? (
                        <span className="text-xs text-rose-600 font-medium shrink-0">Order Cancelled</span>
                      ) : order.status === "processing" ? (
                        <span className="text-xs text-blue-600 font-medium shrink-0">Processing</span>
                      ) : (
                        <span className="text-xs text-amber-600 font-medium shrink-0">Awaiting delivery</span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end items-center">
                  <span className="text-sm text-slate-600">Total:</span>
                  <span className="text-base font-bold font-mono text-slate-900 ml-2">${order.total.toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
