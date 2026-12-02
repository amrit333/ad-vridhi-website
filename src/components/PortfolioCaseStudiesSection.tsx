"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { CASE_STUDY_MODALS, SITE_INFO } from "@/data/site-data";
import { CaseStudyModal } from "./CaseStudyModal";

export function PortfolioCaseStudiesSection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastClickedIndexRef = useRef<number | null>(null);

  const openModal = (idx: number) => {
    lastClickedIndexRef.current = idx;
    setSelectedIndex(idx);
  };

  const closeModal = useCallback(() => {
    setSelectedIndex(null);
    const restoreIdx = lastClickedIndexRef.current;
    if (restoreIdx !== null) {
      setTimeout(() => {
        triggerRefs.current[restoreIdx]?.focus();
      }, 40);
    }
  }, []);

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null) return 0;
      const next = prev === 0 ? CASE_STUDY_MODALS.length - 1 : prev - 1;
      lastClickedIndexRef.current = next;
      return next;
    });
  }, []);

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null) return 0;
      const next = prev === CASE_STUDY_MODALS.length - 1 ? 0 : prev + 1;
      lastClickedIndexRef.current = next;
      return next;
    });
  }, []);

  const activeProject =
    selectedIndex !== null ? CASE_STUDY_MODALS[selectedIndex] : null;

  return (
    <section className="border-y border-brand-lavender bg-[#FAF8FF] py-14">
      <div data-gsap-reveal className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="text-center font-display text-sm font-extrabold uppercase tracking-[0.18em] text-brand-deep">
          Creative Experiences. Measurable Growth.
        </p>
        <p className="mt-1.5 text-center text-xs text-brand-muted">
          Selected brands &amp; campaigns from founder {SITE_INFO.founder.name}&apos;s documented portfolio experience. Click any project to launch its 3D case study.
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CASE_STUDY_MODALS.map((item, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  triggerRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => openModal(idx)}
                data-cursor="project"
                className={`group flex flex-col justify-between rounded-2xl border bg-white px-5 py-5 text-left shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand-purple/50 hover:shadow-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-purple ${
                  isSelected ? "scale-[1.03] border-brand-purple shadow-soft" : "border-brand-lavender"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-lavender px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-deep">
                      <Sparkles className="h-3 w-3 text-brand-purple" />
                      3D Case Study
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-brand-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-purple" />
                  </div>
                  <div className="mt-3 font-display text-lg font-extrabold tracking-tight text-brand-ink">
                    {item.brandName}
                  </div>
                  <div className="mt-1 text-xs font-medium leading-relaxed text-brand-muted">
                    {item.cardSubtitle}
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] font-bold uppercase tracking-wider text-brand-purple group-hover:text-brand-deep">
                  Open Interactive Presentation &rarr;
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <CaseStudyModal
        project={activeProject}
        activeIndex={selectedIndex ?? 0}
        totalCount={CASE_STUDY_MODALS.length}
        onClose={closeModal}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </section>
  );
}
