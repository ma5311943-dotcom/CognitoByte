"use client";
import { useEffect, useState } from "react";
import { apiFetch, isAbortError } from "@/lib/api-client";

export function VisitCounter({ className = "" }: { className?: string }) {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await apiFetch<{ totalToday?: number }>("/api/visits/today", {
          cache: "no-store",
          signal: controller.signal,
          timeoutMs: 8000,
          retries: 0,
        });
        if (!controller.signal.aborted) {
          setTotal(typeof data.totalToday === "number" ? data.totalToday : 0);
        }
      } catch (err) {
        if (isAbortError(err)) return;
        // Keep last known value if network/DB is temporarily unavailable
      }
    }

    load();
    const interval = window.setInterval(load, 60000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, []);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold leading-none text-emerald-700 ${className}`}
      title="Total visits today"
      aria-label="Today's website visits"
    >
      <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
      <span className="tabular-nums">
        {total === null ? "· · ·" : `${total.toLocaleString()} today`}
      </span>
    </span>
  );
}
