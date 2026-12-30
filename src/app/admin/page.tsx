"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiFetch, getErrorMessage, isAbortError } from "@/lib/api-client";
import { ErrorRetryBox } from "@/components/ui/FetchState";
import { Users, Package, DollarSign, ShoppingBag, Tag, ArrowRight, Clock } from "lucide-react";

interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: any[];
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ success?: boolean; stats?: AdminStats }>("/api/admin/stats", { signal });
      if (!signal?.aborted && data?.success && data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      if (isAbortError(err)) return;
      setError(getErrorMessage(err, "Failed to load admin dashboard stats."));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadStats(controller.signal);
    return () => controller.abort();
  }, [loadStats]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-slate-600 mt-1">Welcome back, {user?.name || "Admin"}</p>
      </div>

      {error && (
        <ErrorRetryBox title="Dashboard failed to load" message={error} onRetry={() => loadStats()} />
      )}

      {/* Main Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-brand-600 text-white rounded-2xl p-5 shadow-md border border-brand-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-brand-100 uppercase font-semibold">Total Revenue</p>
              <p className="text-2xl font-black font-mono mt-1 text-white">
                ${loading ? "..." : (stats?.totalRevenue || 0).toFixed(2)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-brand-300 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 uppercase font-semibold">Total Orders</p>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {loading ? "..." : stats?.totalOrders || 0}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-brand-300 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 uppercase font-semibold">Pending Orders</p>
              <p className="text-2xl font-black text-amber-600 mt-1">
                {loading ? "..." : stats?.pendingOrders || 0}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-brand-300 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 uppercase font-semibold">Total Users</p>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {loading ? "..." : stats?.totalUsers || 0}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <Users className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link href="/admin/orders" className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group shadow-sm">
          <span className="font-semibold text-sm text-slate-900 group-hover:text-brand-600 transition-colors">Manage Orders</span>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition-colors" />
        </Link>
        <Link href="/admin/products" className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group shadow-sm">
          <span className="font-semibold text-sm text-slate-900 group-hover:text-brand-600 transition-colors">Digital Products</span>
          <Package className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition-colors" />
        </Link>
        <Link href="/admin/coupons" className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group shadow-sm">
          <span className="font-semibold text-sm text-slate-900 group-hover:text-brand-600 transition-colors">Coupons &amp; Promos</span>
          <Tag className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition-colors" />
        </Link>
        <Link href="/admin/users" className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-brand-300 hover:shadow-md transition-all flex items-center justify-between group shadow-sm">
          <span className="font-semibold text-sm text-slate-900 group-hover:text-brand-600 transition-colors">User Accounts</span>
          <Users className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition-colors" />
        </Link>
      </div>

      {/* Recent Orders Overview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Recent Customer Orders</h2>
          <Link href="/admin/orders" className="text-xs text-brand-600 hover:text-brand-700 font-semibold transition-colors">
            View All Orders &rarr;
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-slate-600">Loading recent orders...</p>
        ) : !stats?.recentOrders || stats.recentOrders.length === 0 ? (
          <p className="text-sm text-slate-600 py-4">No recent orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase bg-slate-50">
                  <th className="py-2.5 px-3">Order ID</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Total</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-xs font-semibold text-brand-600">
                      #{order._id.slice(-6)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 font-medium">
                      {order.userName || order.userEmail || "Customer"}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-900">
                      ${(order.total || 0).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        order.status === "completed" || order.status === "delivered"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>
                        {order.status || "pending"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
