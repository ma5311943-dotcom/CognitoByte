"use client";
import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { apiFetch, getErrorMessage, isAbortError } from "@/lib/api-client";
import { ErrorRetryBox } from "@/components/ui/FetchState";
import { CalendarDays, Eye, MousePointerClick } from "lucide-react";

interface Stats {
  totalToday: number;
  totalAllTime: number;
  daily: { date: string; count: number }[];
}

export default function AdminVisitsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ stats?: Stats }>("/api/admin/visits?days=7", { signal });
      if (!signal?.aborted) {
        setStats(data.stats || null);
      }
    } catch (err) {
      if (isAbortError(err)) return;
      const msg = getErrorMessage(err, "Failed to load visits");
      setError(msg);
      toast.error(msg);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData]);

  const maxDaily = stats ? Math.max(...stats.daily.map((d) => d.count), 1) : 1;
  const last7 = stats ? stats.daily.reduce((sum, d) => sum + d.count, 0) : 0;

  const cards = stats
    ? [
        { label: "Visits Today", value: stats.totalToday, icon: Eye, color: "text-blue-600 bg-blue-50 border-blue-200" },
        { label: "Last 7 Days", value: last7, icon: CalendarDays, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
        { label: "Total Visits (All Time)", value: stats.totalAllTime, icon: MousePointerClick, color: "text-purple-600 bg-purple-50 border-purple-200" },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Website Visits</h1>
        <p className="text-slate-600 mt-1 text-xs sm:text-sm">
          Daily visit counts only — no IP addresses or device data are stored.
        </p>
      </div>

      {error ? (
        <ErrorRetryBox title="Could not load visit analytics" message={error} onRetry={() => fetchData()} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:border-brand-300 transition-all">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${card.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-600 truncate font-semibold uppercase tracking-wider">{card.label}</p>
                      <p className="text-2xl font-black text-slate-900 mt-0.5">
                        {loading ? "—" : card.value.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-slate-900 text-base mb-4 flex items-center justify-between">
              <span>Last 7 Days Traffic</span>
              <span className="text-xs font-mono text-slate-500">Peak: {maxDaily} visits</span>
            </h2>
            {loading ? (
              <p className="text-slate-500 text-sm py-16 text-center">Loading visit counts...</p>
            ) : (
              <div className="flex items-end justify-between gap-2 h-44 pt-4 border-b border-slate-200 pb-2">
                {stats?.daily.map((d) => (
                  <div key={d.date} className="flex flex-col items-center gap-1.5 flex-1 min-w-0 group">
                    <span className="text-[10px] text-slate-600 font-mono group-hover:text-brand-600 transition-colors">{d.count}</span>
                    <div
                      className="w-full rounded-t-lg bg-brand-600 group-hover:bg-brand-700 transition-colors shadow-sm"
                      style={{ height: `${Math.max((d.count / maxDaily) * 100, 6)}%` }}
                      title={`${d.count} visits`}
                    />
                    <span className="text-[10px] text-slate-600 truncate w-full text-center font-mono">
                      {new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
