"use client";

import { motion } from "framer-motion";
import { Sparkles, Layers, BarChart2, ArrowRight } from "lucide-react";
import { CREATIVE_ANGLES } from "@/data/workflow-data";

export function CreativeAngles({
  onInspectTool,
}: {
  onInspectTool: (toolIds: string[], activeToolId: string, nodeId?: string) => void;
}) {
  return (
    <div className="mt-10 rounded-[32px] border border-brand-lavender bg-white p-6 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-pink/55 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-deep">
            <Sparkles className="h-3.5 w-3.5 text-brand-purple" />
            Stage 05 • Creative Angles &amp; Variation Matrix
          </span>
          <h3 className="mt-3 font-display text-2xl font-extrabold text-brand-ink sm:text-3xl">
            Four Distinct Ad Angles Engineered For Controlled Testing
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-brand-muted">
            Instead of betting budget on a single advertisement, Ad-Vridhi pairs human concept direction across four contrasting psychological hooks with creative automation and pre-A/B review workflows.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onInspectTool(["marpipe-hunch"], "marpipe-hunch", "marpipe-hunch")}
            className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-3.5 py-2 text-xs font-bold text-pink-900 transition hover:border-pink-400"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Marpipe / Hunch Variations</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onInspectTool(["motion-app", "adcreative-ai"], "motion-app", "motion-adcreative")
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-900 transition hover:border-brand-electric"
          >
            <BarChart2 className="h-3.5 w-3.5" />
            <span>Motion App &amp; AdCreative.ai</span>
          </button>
        </div>
      </div>

      {/* Four Colourful Visual Creative Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CREATIVE_ANGLES.map((angle, idx) => (
          <motion.button
            key={angle.id}
            type="button"
            onClick={() => onInspectTool(["ad-creative-studio"], "ad-creative-studio", angle.nodeId)}
            whileHover={{ y: -5 }}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.35, delay: idx * 0.06 }}
            className={`group flex flex-col justify-between rounded-3xl border bg-gradient-to-br p-5 text-left transition shadow-xs hover:shadow-soft ${angle.accentBg} ${angle.borderClass}`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xl" aria-hidden="true">
                  {angle.emoji}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${angle.badgeClass}`}>
                  {angle.hookType}
                </span>
              </div>

              <h4 className="mt-4 font-display text-lg font-extrabold text-brand-ink">
                {angle.title}
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-brand-muted">
                {angle.description}
              </p>

              <div className="mt-3 rounded-xl border border-white/80 bg-white/85 p-3 text-[11px] font-semibold italic text-brand-deep">
                &ldquo;{angle.sampleHook}&rdquo;
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3">
              <div className="flex flex-wrap gap-1">
                {angle.formats.map((fmt) => (
                  <span
                    key={fmt}
                    className="rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-bold text-brand-ink"
                  >
                    {fmt}
                  </span>
                ))}
              </div>
              <ArrowRight className="h-4 w-4 text-brand-purple transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
