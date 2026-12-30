import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#eaf0fb] flex items-center justify-center px-4 pt-20">
      <div className="text-center bg-white border border-slate-200 rounded-3xl p-10 shadow-sm max-w-md w-full">
        <p className="text-7xl font-black text-brand-600 mb-3">404</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-3">
          Page Not Found
        </h1>
        <p className="text-slate-600 text-sm mb-8 leading-relaxed">
          This page doesn&apos;t exist or was moved. Let&apos;s get you back on track.
        </p>
        <Link href="/" className="btn-primary">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>
    </div>
  );
}
