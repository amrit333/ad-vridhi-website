"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Rocket, Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import {
  DEPLOYMENT_CHECKLIST,
  WORKFLOW_NODES,
  WORKFLOW_NODE_STATUSES,
  WORKFLOW_STAGES,
  WORKFLOW_STATUS_META,
  WORKFLOW_TOOLS,
} from "@/data/workflow-data";

export function CampaignStage({
  onInspectTool,
}: {
  onInspectTool: (toolIds: string[], activeToolId: string, nodeId?: string) => void;
}) {
  const [checkedItems, setCheckedItems] = useState<string[]>([...DEPLOYMENT_CHECKLIST]);
  const [launchSuccess, setLaunchSuccess] = useState(false);

  const toggleCheck = (item: string) => {
    setLaunchSuccess(false);
    setCheckedItems((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const allChecked = checkedItems.length === DEPLOYMENT_CHECKLIST.length;

  const triggerLaunchCelebration = () => {
    setCheckedItems([...DEPLOYMENT_CHECKLIST]);
    setLaunchSuccess(true);
  };

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-12">
      {/* Stage-by-Stage Interactive Explorer (Primary mobile experience + desktop quick-reference) */}
      <div className="rounded-[32px] border border-brand-lavender bg-white p-6 shadow-soft lg:col-span-7 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-brand-lavender px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-deep">
              Stage-By-Stage Blueprint
            </span>
            <h3 className="mt-2.5 font-display text-2xl font-extrabold text-brand-ink">
              Complete 7-Stage Campaign Methodology
            </h3>
          </div>
        </div>

        <div className="mt-6 space-y-3.5">
          {WORKFLOW_STAGES.map((stage) => {
            const stageNodes = WORKFLOW_NODES.filter((n) => n.stageId === stage.id);
            return (
              <div
                key={stage.id}
                className="rounded-2xl border border-brand-lavender/80 bg-[#FAF8FF]/80 p-4 transition hover:border-brand-purple/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-purple to-brand-electric font-display text-xs font-extrabold text-white">
                      {stage.number}
                    </span>
                    <h4 className="font-display text-base font-extrabold text-brand-ink">
                      {stage.title}
                    </h4>
                  </div>
                  <span className="text-[11px] font-semibold text-brand-purple">{stage.tagline}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {stageNodes.map((node) => {
                    const status = WORKFLOW_NODE_STATUSES[node.id] || "PENDING";
                    const meta = WORKFLOW_STATUS_META[status];
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => onInspectTool(node.toolIds, node.primaryToolId, node.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-brand-lavender bg-white px-3 py-1.5 text-left text-xs font-bold text-brand-ink shadow-2xs transition hover:border-brand-purple hover:bg-brand-lavender/35"
                      >
                        <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                        <span>{node.title}</span>
                        {node.toolIds.length > 1 ? (
                          <span className="text-[10px] font-semibold text-brand-muted">
                            ({node.toolIds.map((id) => WORKFLOW_TOOLS[id]?.name).filter(Boolean).join(" / ")})
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stage 07 Interactive Launch Checklist & Success Animation */}
      <div className="flex flex-col justify-between rounded-[32px] border border-emerald-200/90 bg-gradient-to-br from-white via-[#F6FDF9] to-[#F3EEFF] p-6 shadow-soft lg:col-span-5 sm:p-8">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
              <Rocket className="h-3.5 w-3.5" />
              Stage 07 • Final Deployment
            </span>
            <button
              type="button"
              onClick={() => {
                setLaunchSuccess(false);
                setCheckedItems([...DEPLOYMENT_CHECKLIST]);
              }}
              aria-label="Reset launch checklist preview"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-muted hover:text-brand-deep"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>

          <h3 className="mt-3 font-display text-2xl font-extrabold text-brand-ink">
            Campaign Deployment Checklist
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-brand-muted">
            Every campaign passes six mandatory pre-launch checks—spanning pixel tracking verification, creative approvals, placements, and budget rules—before publication.
          </p>

          <ul className="mt-5 space-y-2.5">
            {DEPLOYMENT_CHECKLIST.map((item) => {
              const checked = checkedItems.includes(item);
              return (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => toggleCheck(item)}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition ${
                      checked
                        ? "border-emerald-200 bg-white text-emerald-950 shadow-2xs"
                        : "border-slate-200 bg-white/60 text-brand-muted hover:border-brand-purple/40"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 transition ${
                        checked ? "text-emerald-500" : "text-slate-300"
                      }`}
                    />
                    <span>{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-6 space-y-4">
          <button
            type="button"
            onClick={triggerLaunchCelebration}
            disabled={!allChecked}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-purple to-brand-electric px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-soft transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            <span>{launchSuccess ? "Deployment Verified!" : "Simulate Final Campaign Launch"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <AnimatePresence>
            {launchSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                className="relative overflow-hidden rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-500 to-teal-600 p-4 text-white shadow-md"
              >
                <div className="flex items-start gap-3">
                  <motion.span
                    initial={{ scale: 0.6 }}
                    animate={{ scale: [1, 1.16, 1] }}
                    transition={{ duration: 0.6 }}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20"
                  >
                    <Sparkles className="h-5 w-5 text-white" />
                  </motion.span>
                  <div>
                    <div className="font-display text-sm font-extrabold">
                      Campaign Published &amp; Tracking Active
                    </div>
                    <p className="mt-0.5 text-xs text-white/90">
                      All 6 QA checkpoints verified. Telemetry monitoring begins across Meta Events Manager &amp; GA4.
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
