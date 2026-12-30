"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface ErrorRetryBoxProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorRetryBox({
  title = "Unable to load data",
  message,
  onRetry,
  className,
}: ErrorRetryBoxProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm",
        className
      )}
    >
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-md mx-auto">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Try Again
        </button>
      )}
    </div>
  );
}
