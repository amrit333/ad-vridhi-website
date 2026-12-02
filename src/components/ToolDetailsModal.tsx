"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, CheckCircle2, Sparkles, ArrowUpRight, ShieldCheck } from "lucide-react";
import {
  WORKFLOW_NODE_STATUSES,
  WORKFLOW_STATUS_META,
  WORKFLOW_TOOLS,
  type WorkflowToolDetail,
} from "@/data/workflow-data";

export function ToolDetailsModal({
  toolIds,
  activeToolId,
  nodeId,
  onSelectToolId,
  onClose,
}: {
  toolIds: string[];
  activeToolId: string | null;
  nodeId?: string | null;
  onSelectToolId: (id: string) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!activeToolId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeToolId, onClose]);

  const tool: WorkflowToolDetail | undefined = activeToolId ? WORKFLOW_TOOLS[activeToolId] : undefined;
  const status = nodeId ? WORKFLOW_NODE_STATUSES[nodeId] : undefined;
  const statusMeta = status ? WORKFLOW_STATUS_META[status] : undefined;

  return (
    <AnimatePresence>
      {tool ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tool-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1B123C]/55 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[30px] border border-brand-lavender bg-white shadow-[0_30px_80px_-15px_rgba(32,16,86,0.35)]"
          >
            {/* Header gradient strip */}
            <div className="border-b border-brand-lavender bg-gradient-to-r from-[#F5F0FF] via-[#FAF8FF] to-[#EEF2FF] px-6 py-5 sm:px-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-brand-deep shadow-xs">
                      <Sparkles className="h-3 w-3 text-brand-purple" />
                      {tool.category}
                    </span>
                    {statusMeta ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${statusMeta.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                        {statusMeta.label}
                      </span>
                    ) : null}
                  </div>
                  <h3
                    id="tool-modal-title"
                    className="mt-2.5 font-display text-2xl font-extrabold text-brand-ink sm:text-3xl"
                  >
                    {tool.name}
                  </h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-brand-purple">
                    {tool.stageLabel}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close tool details panel"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-lavender bg-white text-brand-deep transition hover:bg-brand-lavender"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Multi-tool switcher when node has 2+ platforms */}
              {toolIds.length > 1 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {toolIds.map((id) => {
                    const entry = WORKFLOW_TOOLS[id];
                    if (!entry) return null;
                    const active = id === tool.id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectToolId(id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-gradient-to-r from-brand-purple to-brand-electric text-white shadow-xs"
                            : "border border-brand-lavender bg-white text-brand-deep hover:bg-brand-lavender/60"
                        }`}
                      >
                        {entry.name}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Body */}
            <div className="max-h-[68vh] space-y-5 overflow-y-auto px-6 py-6 sm:px-8">
              <div>
                <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-brand-muted">
                  Purpose In Our Workflow
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-ink">{tool.purpose}</p>
              </div>

              <div className="rounded-2xl border border-brand-lavender bg-[#FAF8FF] p-4 sm:p-5">
                <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-brand-deep">
                  How We Use It
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {tool.howWeUseIt.map((step) => (
                    <li key={step} className="flex items-start gap-2.5 text-sm text-brand-ink">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-purple" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-4">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-emerald-800">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  <span>Workflow Output Produced</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-emerald-950">{tool.output}</p>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl border border-brand-lavender bg-brand-lavender/35 p-3.5 text-xs leading-relaxed text-brand-deep">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-purple" />
                <span>
                  {tool.note ||
                    "Platform capabilities belong to their respective third-party tools and are selected by Ad-Vridhi strategists based on campaign scope, budget, and testing needs rather than bundled automatically into every account."}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
