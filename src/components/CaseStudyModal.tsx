"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Info,
  Sparkles,
  Wrench,
  X,
  Youtube,
} from "lucide-react";
import type { CaseStudyModalData } from "@/data/site-data";

const CaseStudyCharacter3D = dynamic(
  () => import("./CaseStudyCharacter3D").then((mod) => mod.CaseStudyCharacter3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 w-full items-center justify-center rounded-3xl bg-brand-lavender/50 lg:h-full lg:min-h-[420px]">
        <span className="font-display text-xs font-bold uppercase tracking-widest text-brand-deep">
          Loading Interactive 3D Scene...
        </span>
      </div>
    ),
  }
);

function ModalCounter({ value }: { value: string }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const match = value.match(/^([^0-9]*)([0-9,]+)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }
    const [, prefix, numStr, suffix] = match;
    const target = Number(numStr.replace(/,/g, ""));
    const hasComma = numStr.includes(",");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !target) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const dur = 850;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const num = Math.round(eased * target);
      setDisplay(`${prefix}${hasComma ? num.toLocaleString("en-IN") : num}${suffix}`);
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return <span>{display}</span>;
}

export function CaseStudyModal({
  project,
  activeIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
}: {
  project: CaseStudyModalData | null;
  activeIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    document.body.style.overflow = "hidden";
    scrollProgressRef.current = 0;
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;

    // Focus close button cleanly for keyboard accessibility
    const focusTimer = setTimeout(() => closeBtnRef.current?.focus(), 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose, onPrev, onNext]);

  const handleRightScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    scrollProgressRef.current = el.scrollTop / maxScroll;
  };

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="case-study-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.26 }}
          onClick={onClose}
          className="fixed inset-0 z-[960] flex items-center justify-center bg-brand-ink/55 p-0 backdrop-blur-md md:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
        >
          <motion.div
            key="case-study-shell"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative flex h-full w-full flex-col overflow-hidden bg-white/95 shadow-2xl md:h-[88vh] md:max-h-[90vh] md:w-[90vw] md:max-w-[1260px] md:rounded-[34px]"
          >
            {/* Top Modal Bar: Project Counter + Prev/Next + Visible Close */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-brand-lavender bg-white/90 px-5 py-3.5 sm:px-7">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-brand-lavender px-3 py-1 text-xs font-extrabold text-brand-deep">
                  Case Study 0{activeIndex + 1} / 0{totalCount}
                </span>
                <span className="hidden text-xs font-semibold text-brand-muted sm:inline">
                  {project.brandName}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous project"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-brand-lavender bg-white text-brand-deep transition hover:-translate-x-0.5 hover:border-brand-purple hover:bg-brand-lavender/40"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next project"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-brand-lavender bg-white text-brand-deep transition hover:translate-x-0.5 hover:border-brand-purple hover:bg-brand-lavender/40"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close case study modal"
                  className="ml-2 inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-ink px-4 text-xs font-bold text-white transition hover:bg-brand-deep"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Two-Column Body: Left 40% Fixed Interactive 3D Stage | Right 60% Scrollable Study */}
            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
              {/* LEFT 40% */}
              <div className="shrink-0 border-b border-brand-lavender bg-gradient-to-br from-[#F6F2FF] to-[#FCF3FA] p-4 lg:w-[40%] lg:border-b-0 lg:border-r lg:p-6">
                <CaseStudyCharacter3D
                  projectId={project.id}
                  fallbackImage={project.fallbackImage}
                  brandName={project.brandName}
                  scrollRef={scrollProgressRef}
                  active={Boolean(project)}
                />
              </div>

              {/* RIGHT 60% */}
              <div
                ref={scrollContainerRef}
                onScroll={handleRightScroll}
                className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-9 sm:py-8 lg:w-[60%]"
              >
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-7"
                >
                  {/* Header */}
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-lavender px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-deep">
                      <Sparkles className="h-3.5 w-3.5 text-brand-purple" />
                      {project.category}
                    </span>
                    <h2
                      id="case-study-modal-title"
                      className="mt-3 font-display text-2xl font-extrabold leading-tight text-brand-ink sm:text-3xl"
                    >
                      {project.brandName} — {project.projectTitle}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-base">
                      {project.overview}
                    </p>
                  </div>

                  {/* Business Objectives & Challenge */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-brand-lavender bg-[#FAF8FF] p-5">
                      <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                        Business Objectives
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {project.objectives.map((obj) => (
                          <li key={obj} className="flex items-start gap-2 text-xs font-medium text-brand-ink">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-purple" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-brand-lavender bg-white p-5">
                      <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                        Core Challenge
                      </h3>
                      <p className="mt-3 text-xs leading-relaxed text-brand-muted sm:text-sm">
                        {project.challenge}
                      </p>
                    </div>
                  </div>

                  {/* Strategy & Execution */}
                  <div>
                    <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                      Strategy &amp; Execution
                    </h3>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {project.strategyExecution.map((item, idx) => (
                        <div
                          key={item}
                          className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 text-xs font-semibold text-brand-ink shadow-xs"
                        >
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-lavender text-[10px] font-extrabold text-brand-deep">
                            {idx + 1}
                          </span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PROJECT-SPECIFIC RESULTS & VISUALS */}

                  {/* Project 1: Solitaire Infosys — Strictly Separate Paid vs Organic Metrics */}
                  {project.id === "solitaire" ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                          Verified Campaign Results (Paid vs. Organic Separated)
                        </h3>
                        <span className="text-[11px] font-semibold text-brand-muted">
                          Distinct campaigns &amp; measurement windows
                        </span>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {/* Paid Campaign Block */}
                        <div className="rounded-2xl border border-brand-purple/30 bg-gradient-to-br from-brand-lavender/75 to-white p-5">
                          <span className="inline-block rounded-full bg-brand-purple px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                            Paid Meta Ads Track (2 Months)
                          </span>
                          {project.paidMetrics?.map((m) => (
                            <div key={m.label} className="mt-3">
                              <div className="font-display text-3xl font-extrabold text-brand-deep">
                                <ModalCounter value={m.value} />
                              </div>
                              <div className="text-sm font-bold text-brand-ink">{m.label}</div>
                              <div className="mt-1 text-xs text-brand-muted">{m.period}</div>
                            </div>
                          ))}
                        </div>

                        {/* Organic Growth Track */}
                        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-white p-5">
                          <span className="inline-block rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                            Organic Instagram Track (₹0 Ad Spend)
                          </span>
                          <div className="mt-3 space-y-3">
                            {project.organicMetrics?.map((m) => (
                              <div key={m.label} className="border-b border-emerald-100 pb-2 last:border-0 last:pb-0">
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="font-display text-xl font-extrabold text-emerald-900">
                                    <ModalCounter value={m.value} />
                                  </span>
                                  <span className="text-xs font-bold text-emerald-800">{m.label}</span>
                                </div>
                                <div className="text-[11px] text-emerald-700">{m.period}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Project 2: Stitchery by Preet — Metrics + Visual ManyChat Automation Flow */}
                  {project.id === "stitchery" ? (
                    <div className="space-y-5">
                      <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                        Month-1 Launch Results &amp; Automation Pipeline
                      </h3>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {project.launchMetrics?.map((m) => (
                          <div
                            key={m.label}
                            className="rounded-2xl border border-brand-lavender bg-gradient-to-br from-[#FDF2FA] to-white p-5"
                          >
                            <div className="font-display text-3xl font-extrabold text-brand-deep">
                              <ModalCounter value={m.value} />
                            </div>
                            <div className="text-sm font-bold text-brand-ink">{m.label}</div>
                            <div className="mt-1 text-xs text-brand-muted">{m.period}</div>
                          </div>
                        ))}
                      </div>

                      {project.automationFlow ? (
                        <div className="rounded-2xl border border-brand-lavender bg-[#FAF8FF] p-5">
                          <div className="mb-3 text-[11px] font-extrabold uppercase tracking-wider text-brand-purple">
                            Visual ManyChat Automation Flow
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {project.automationFlow.map((node, idx) => (
                              <div key={node} className="flex items-center gap-2">
                                <motion.span
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: 0.15 + idx * 0.08 }}
                                  className="rounded-xl border border-brand-purple/25 bg-white px-3 py-2 text-xs font-bold text-brand-deep shadow-xs"
                                >
                                  {node}
                                </motion.span>
                                {idx < project.automationFlow!.length - 1 ? (
                                  <ChevronRight className="h-4 w-4 text-brand-purple" />
                                ) : null}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Project 3: Daydream Epoxy — Interactive Qualitative SEO Activity Explorer */}
                  {project.id === "daydream" ? (
                    <div className="space-y-4">
                      <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                        SEO Execution Scope &amp; Activity Modules
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {project.seoActivities?.map((act) => (
                          <div
                            key={act.title}
                            className="rounded-2xl border border-brand-lavender bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand-purple/40 hover:shadow-sm"
                          >
                            <div className="font-display text-sm font-extrabold text-brand-ink">
                              {act.title}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                              {act.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                      {project.seoDisclaimer ? (
                        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                          <span>{project.seoDisclaimer}</span>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Project 4: Tech Wealth Coach — Animated YouTube Analytics Dashboard */}
                  {project.id === "techwealth" ? (
                    <div className="space-y-4">
                      <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                        YouTube Studio Performance Dashboard
                      </h3>
                      <div className="rounded-3xl bg-gradient-to-br from-[#20202A] via-[#2B235A] to-[#39208C] p-6 text-white shadow-lg">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                            <Youtube className="h-4 w-4 text-red-400" />
                            YouTube Studio Analytics
                          </span>
                          <span className="text-[11px] text-white/75">{project.youtubePeriod}</span>
                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-3">
                          {project.youtubeMetrics?.map((m) => (
                            <div key={m.label} className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                              <div className="font-display text-2xl font-extrabold text-white">
                                <ModalCounter value={m.value} />
                              </div>
                              <div className="mt-1 text-xs font-medium text-brand-lavender">
                                {m.label}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Progressive Animated Watch-Time Bars */}
                        <div className="mt-5 flex h-14 items-end gap-2 rounded-2xl bg-black/25 p-3" aria-hidden="true">
                          {[22, 34, 41, 56, 68, 74, 88, 100].map((h, i) => (
                            <motion.div
                              key={h}
                              initial={{ scaleY: 0 }}
                              animate={{ scaleY: 1 }}
                              transition={{ duration: 0.55, delay: 0.1 + i * 0.07 }}
                              style={{ height: `${h}%` }}
                              className="flex-1 origin-bottom rounded-t-md bg-gradient-to-t from-brand-purple to-brand-cyan"
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Tools Used */}
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                      <Wrench className="h-3.5 w-3.5 text-brand-purple" />
                      Tools Used
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {project.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full border border-brand-lavender bg-[#FAF8FF] px-3.5 py-1.5 text-xs font-bold text-brand-deep"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Closing Summary & CTA */}
                  <div className="rounded-2xl border border-brand-lavender bg-brand-lavender/45 p-5">
                    <div className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                      Project Summary
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-brand-ink">
                      {project.closingSummary}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <Link
                        href="/contact"
                        onClick={onClose}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-purple to-brand-electric px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm"
                      >
                        <span>Start a Similar Growth Project</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full border border-brand-purple/30 bg-white px-5 py-2.5 text-xs font-bold text-brand-deep hover:bg-brand-lavender/30"
                      >
                        Back to Portfolio
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
