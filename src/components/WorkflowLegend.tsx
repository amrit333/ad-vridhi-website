"use client";

import { Play, Pause, Maximize2 } from "lucide-react";
import {
  WORKFLOW_STATUS_META,
  WORKFLOW_STAGES,
  type WorkflowStageId,
  type WorkflowStatus,
} from "@/data/workflow-data";

const NODE_TYPE_LEGEND = [
  { label: "Process Stage", chipClass: "border-brand-purple/30 bg-white text-brand-deep" },
  { label: "Research Tool", chipClass: "border-cyan-200 bg-cyan-50/90 text-cyan-800" },
  { label: "AI Tool", chipClass: "border-indigo-200 bg-indigo-50/90 text-indigo-800" },
  { label: "Creative Production", chipClass: "border-pink-200 bg-pink-50/90 text-pink-800" },
  { label: "Testing & Deployment", chipClass: "border-emerald-200 bg-emerald-50/90 text-emerald-800" },
];

export function WorkflowLegend({
  activeStage,
  isPlaying,
  onSelectStage,
  onTogglePlay,
  onResetView,
}: {
  activeStage: WorkflowStageId | "all";
  isPlaying: boolean;
  onSelectStage: (stageId: WorkflowStageId | "all") => void;
  onTogglePlay: () => void;
  onResetView: () => void;
}) {
  const statusKeys: WorkflowStatus[] = ["COMPLETE", "ONGOING", "PENDING"];

  return (
    <div className="space-y-4 rounded-[26px] border border-brand-lavender bg-white/90 p-4 shadow-soft backdrop-blur-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-lavender/70 pb-4">
        {/* Compact Status Legend */}
        <div className="flex flex-wrap items-center gap-2.5" aria-label="Workflow status legend">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand-muted">
            Status Key:
          </span>
          {statusKeys.map((status) => {
            const meta = WORKFLOW_STATUS_META[status];
            return (
              <span
                key={status}
                title={meta.description}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${meta.badgeClass}`}
              >
                <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                {meta.label}
              </span>
            );
          })}
        </div>

        {/* Node Category Legend */}
        <div className="flex flex-wrap items-center gap-2" aria-label="Node type legend">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand-muted">
            Layers:
          </span>
          {NODE_TYPE_LEGEND.map((item) => (
            <span
              key={item.label}
              className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${item.chipClass}`}
            >
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* Stage Filter & Guided Sequence Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter workflow stages">
          <button
            type="button"
            role="tab"
            aria-selected={activeStage === "all"}
            onClick={() => onSelectStage("all")}
            className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider transition ${
              activeStage === "all"
                ? "bg-gradient-to-r from-brand-purple to-brand-electric text-white shadow-xs"
                : "border border-brand-lavender bg-[#FAF8FF] text-brand-deep hover:bg-brand-lavender/60"
            }`}
          >
            Full Architecture
          </button>
          {WORKFLOW_STAGES.map((stage) => {
            const isSelected = activeStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectStage(stage.id)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  isSelected
                    ? "bg-brand-deep text-white shadow-xs"
                    : "border border-brand-lavender bg-white text-brand-muted hover:border-brand-purple/40 hover:text-brand-ink"
                }`}
              >
                {stage.number}. {stage.title}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-purple/30 bg-brand-lavender/60 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-brand-deep transition hover:bg-brand-lavender"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? "Pause Walkthrough" : "Walkthrough Sequence"}</span>
          </button>

          <button
            type="button"
            onClick={onResetView}
            className="hidden items-center gap-1.5 rounded-full border border-brand-lavender bg-white px-3.5 py-1.5 text-[11px] font-bold text-brand-ink transition hover:bg-[#FAF8FF] md:inline-flex"
          >
            <Maximize2 className="h-3.5 w-3.5 text-brand-purple" />
            <span>Fit View</span>
          </button>
        </div>
      </div>
    </div>
  );
}
