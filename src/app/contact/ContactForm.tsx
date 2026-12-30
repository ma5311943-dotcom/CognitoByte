"use client";
import { useState } from "react";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { apiFetch, getErrorMessage } from "@/lib/api-client";

type FormState = "idle" | "loading" | "success" | "error";

const SERVICE_OPTIONS = [
  "n8n Automation",
  "AI Agent",
  "Chatbot Building",
  "Workflow Design",
  "Web Development",
  "Not sure yet",
];

const BUDGET_OPTIONS = [
  "Under $500",
  "$500 – $1,000",
  "$1,000 – $3,000",
  "$3,000+",
  "Let's discuss",
];

export function ContactForm() {
  const [formState, setFormState] = useState<FormState>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    service: "",
    budget: "",
    message: "",
  });

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (formState === "loading") return;
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setFormState("loading");
    setErrorMessage("");
    try {
      await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setFormState("success");
      toast.success("Message sent! We'll reply within 24 hours.");
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to send. Please try again.");
      setFormState("error");
      setErrorMessage(msg);
      toast.error(msg);
    }
  }

  if (formState === "success") {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center flex flex-col items-center justify-center min-h-[400px] shadow-lg">
        <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8 text-emerald-600" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-2">
          Message Received!
        </h3>
        <p className="text-slate-600 max-w-sm text-sm">
          Thanks for reaching out. We&apos;ll review your project requirements and get back to you within 24 hours.
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500 focus:bg-white transition-all duration-200";
  const labelClass =
    "block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2";

  return (
    <div className="bg-white border border-slate-200 p-8 sm:p-10 rounded-3xl shadow-lg relative">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>
              Name <span className="text-rose-500">*</span>
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your full name"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className={labelClass}>
              Email <span className="text-rose-500">*</span>
            </label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@company.com"
              className={inputClass}
              required
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Company</label>
          <input
            name="company"
            value={form.company}
            onChange={handleChange}
            placeholder="Your company name (optional)"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Service Needed</label>
            <select
              name="service"
              value={form.service}
              onChange={handleChange}
              className={cn(inputClass, "bg-slate-50 text-slate-900")}
            >
              <option value="" className="bg-white text-slate-500">Select a service</option>
              {SERVICE_OPTIONS.map((s) => (
                <option key={s} value={s} className="bg-white text-slate-900">
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Budget Range</label>
            <select
              name="budget"
              value={form.budget}
              onChange={handleChange}
              className={cn(inputClass, "bg-slate-50 text-slate-900")}
            >
              <option value="" className="bg-white text-slate-500">Select budget</option>
              {BUDGET_OPTIONS.map((b) => (
                <option key={b} value={b} className="bg-white text-slate-900">
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>
            Message <span className="text-rose-500">*</span>
          </label>
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Tell us about your project. What repetitive tasks are slowing you down?"
            rows={5}
            className={cn(inputClass, "resize-none")}
            required
          />
        </div>

        {formState === "error" && (
          <div className="flex items-center gap-2 text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage || "Something went wrong. Please try again or email us directly."}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={formState === "loading"}
          className="btn-primary w-full justify-center py-4 text-base font-bold disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {formState === "loading" ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" /> Sending...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </>
          )}
        </button>

        <p className="text-center text-xs text-slate-600">
          We respond within 24 hours. Your details are safe &amp; confidential.
        </p>
      </form>
    </div>
  );
}
