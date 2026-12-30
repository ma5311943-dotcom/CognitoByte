"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Activity,
  ShieldCheck,
  Zap,
  Pause,
  Play,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/utils";

interface Slide {
  id: number;
  tag: string;
  badgeStyle: string;
  title: string;
  subtitle: string;
  image: string;
  metrics: { label: string; value: string; icon: React.ElementType }[];
  ctaText: string;
  ctaLink: string;
}

const SLIDE_DURATION_MS = 6000;

const SLIDES: Slide[] = [
  {
    id: 1,
    tag: "Autonomous Orchestration",
    badgeStyle: "bg-brand-600 text-white",
    title: "Enterprise AI Workflow Engines That Never Sleep",
    subtitle:
      "Deeply connected n8n pipelines and custom API engines that eliminate 20+ hours of manual labor per week. Synchronize lead routing, invoicing, and cross-platform actions automatically.",
    image: "/images/ai-automation-banner.jpg",
    metrics: [
      { label: "Manual Effort Cut", value: "85%", icon: Zap },
      { label: "Pipeline Reliability", value: "99.9%", icon: ShieldCheck },
    ],
    ctaText: "Explore Workflows",
    ctaLink: "/projects",
  },
  {
    id: 2,
    tag: "Multi-Agent Intelligence",
    badgeStyle: "bg-indigo-600 text-white",
    title: "Collaborative AI Swarms Built for Complex Decisioning",
    subtitle:
      "Deploy intelligent agents capable of real-time web exploration, automated qualification, multi-step customer support, and direct CRM execution with dynamic context memory.",
    image: "/images/ai-agent-network.jpg",
    metrics: [
      { label: "Execution Velocity", value: "10x", icon: Activity },
      { label: "Active Coverage", value: "24/7", icon: Sparkles },
    ],
    ctaText: "View Agent Systems",
    ctaLink: "/services",
  },
  {
    id: 3,
    tag: "Observability & Control",
    badgeStyle: "bg-emerald-600 text-white",
    title: "Unified Command Center & High-Throughput Telemetry",
    subtitle:
      "Full visibility over every prompt execution, token spend, error recovery, and data sync. Designed with enterprise-grade sandboxing and zero unauthorized leaks.",
    image: "/images/ai-command-center.jpg",
    metrics: [
      { label: "Average Token Latency", value: "<150ms", icon: Zap },
      { label: "Data Sandbox Check", value: "100%", icon: ShieldCheck },
    ],
    ctaText: "See Enterprise Pricing",
    ctaLink: "/pricing",
  },
];

export function ShowcaseSlider() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const isPaused = isHovered || isFocused || userPaused || Boolean(shouldReduceMotion);

  const goToSlide = useCallback((nextIndex: number, dir?: number) => {
    setCurrent((prev) => {
      if (nextIndex === prev) return prev;
      setDirection(dir ?? (nextIndex > prev ? 1 : -1));
      return nextIndex;
    });
  }, []);

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(nextSlide, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextSlide();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevSlide();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    // Trigger slide only on deliberate horizontal swipes
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  const slide = SLIDES[current];

  const slideVariants = {
    enter: (dir: number) =>
      shouldReduceMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir > 0 ? 32 : -32 },
    center: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      shouldReduceMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir > 0 ? -32 : 32 },
  };

  return (
    <section className="relative py-20 bg-[#eaf0fb] overflow-hidden">
      <div className="container-wide px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-brand-700 text-xs font-semibold uppercase tracking-wider mb-4 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>Interactive Innovation Showcase</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Architecting the Future of{" "}
            <span className="text-brand-600">Autonomous Business</span>
          </h2>
          <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
            Discover how CognitoByte combines modern AI agent architectures, self-healing workflows, and custom telemetry to automate entire business departments.
          </p>
        </div>

        {/* Carousel Card */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="CognitoByte Capabilities Showcase"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 lg:p-10 shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {/* Quick-Jump Chapter Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-8 pb-6 border-b border-slate-200" role="tablist" aria-label="Showcase slides">
            {SLIDES.map((s, idx) => {
              const active = idx === current;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => goToSlide(idx)}
                  className={cn(
                    "relative overflow-hidden text-left px-4 py-3 rounded-2xl border transition-all duration-200 cursor-pointer",
                    active
                      ? "bg-brand-50/70 border-brand-300 shadow-sm"
                      : "bg-slate-50/70 border-slate-200 hover:bg-slate-100/80 hover:border-slate-300"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn("text-[11px] font-mono font-bold", active ? "text-brand-700" : "text-slate-500")}>
                      0{idx + 1}
                    </span>
                    <span className={cn("text-[11px] font-semibold truncate flex-1", active ? "text-slate-900" : "text-slate-600")}>
                      {s.tag}
                    </span>
                  </div>
                  {/* Progress indicator inside active tab */}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-100">
                      <span
                        key={`${current}-${userPaused ? "paused" : "play"}`}
                        className="block h-full bg-brand-600 origin-left"
                        style={{
                          animation: shouldReduceMotion ? "none" : `slideProgress ${SLIDE_DURATION_MS}ms linear forwards`,
                          animationPlayState: isPaused ? "paused" : "running",
                        }}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Animated Slide Body */}
          <div className="relative min-h-[420px] flex items-center" aria-live="polite">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={slide.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                {/* Left Content Column */}
                <div className="lg:col-span-6 flex flex-col justify-between">
                  <div>
                    <div
                      className={cn(
                        "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-5 shadow-sm",
                        slide.badgeStyle
                      )}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{slide.tag}</span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight mb-4 tracking-tight">
                      {slide.title}
                    </h3>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-7">
                      {slide.subtitle}
                    </p>

                    {/* Metrics */}
                    <div className="grid grid-cols-2 gap-4 mb-7">
                      {slide.metrics.map((metric, idx) => {
                        const Icon = metric.icon;
                        return (
                          <div
                            key={idx}
                            className="bg-slate-50 border border-slate-200 rounded-2xl p-4 hover:border-brand-300 transition-colors"
                          >
                            <div className="flex items-center gap-2 text-brand-600 mb-1">
                              <Icon className="w-4 h-4 shrink-0" />
                              <span className="text-xs text-slate-600 font-medium truncate">{metric.label}</span>
                            </div>
                            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                              {metric.value}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href={slide.ctaLink}
                      className="btn-primary inline-flex items-center gap-2 group/btn"
                    >
                      <span>{slide.ctaText}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                    </Link>

                    <Link
                      href="/contact"
                      className="btn-secondary inline-flex items-center gap-2"
                    >
                      <span>Schedule Consultation</span>
                    </Link>
                  </div>
                </div>

                {/* Right Image Display */}
                <div className="lg:col-span-6 relative">
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-slate-100 group/img">
                    <SafeImage
                      src={slide.image}
                      alt={slide.title}
                      fill
                      priority
                      className="object-cover transition-transform duration-700 ease-out group-hover/img:scale-[1.03]"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      fallback={
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-900 text-slate-300 font-semibold text-sm">
                          {slide.tag}
                        </div>
                      }
                    />

                    {/* Crisp status bar */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        <span className="text-xs font-semibold text-slate-900 tracking-wide truncate">
                          Live CognitoByte Architecture
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-600 shrink-0 ml-2">
                        {current + 1} / {SLIDES.length}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slider Controls Bar */}
          <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            {/* Dots */}
            <div className="flex items-center gap-2">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={cn(
                    "h-2.5 rounded-full transition-all duration-300 cursor-pointer",
                    idx === current
                      ? "w-8 bg-brand-600"
                      : "w-2.5 bg-slate-300 hover:bg-slate-400"
                  )}
                  aria-label={`Go to slide ${idx + 1}: ${s.tag}`}
                />
              ))}
              <span className="ml-2 text-xs text-slate-500 hidden sm:inline">
                Use arrow keys or swipe to navigate
              </span>
            </div>

            {/* Playback & Nav Arrows */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                className="h-9 px-3 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                aria-label={userPaused ? "Resume autoplay" : "Pause autoplay"}
              >
                {userPaused ? (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" /> Play
                  </>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={prevSlide}
                className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center transition-all active:scale-95 shadow-sm cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center transition-all active:scale-95 shadow-sm cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideProgress {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }
      `}</style>
    </section>
  );
}
