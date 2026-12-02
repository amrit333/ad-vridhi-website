"use client";

import { memo } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import {
  Workflow,
  Search,
  Sparkles,
  Palette,
  Activity,
  Rocket,
  Info,
} from "lucide-react";
import {
  WORKFLOW_STATUS_META,
  WORKFLOW_TOOLS,
  type WorkflowNodeKind,
  type WorkflowNodeSpec,
  type WorkflowStatus,
} from "@/data/workflow-data";

export interface WorkflowNodeData extends Record<string, unknown> {
  spec: WorkflowNodeSpec;
  status: WorkflowStatus;
  isHovered?: boolean;
  isConnectedHighlight?: boolean;
  isSelected?: boolean;
  isStageActive?: boolean;
  isRevealed?: boolean;
  onInspectTool: (toolIds: string[], activeToolId: string, nodeId: string) => void;
  onHoverNode: (nodeId: string | null) => void;
}

export type WorkflowFlowNode = Node<WorkflowNodeData, "workflowNode">;

const KIND_STYLE: Record<
  WorkflowNodeKind,
  {
    wrapper: string;
    iconBg: string;
    label: string;
    Icon: typeof Workflow;
  }
> = {
  process: {
    wrapper: "border-[#DFD4FC] bg-white",
    iconBg: "bg-[#F0EAFE] text-[#39208C]",
    label: "Process Stage",
    Icon: Workflow,
  },
  research: {
    wrapper: "border-cyan-200/90 bg-gradient-to-br from-white to-cyan-50/75",
    iconBg: "bg-cyan-100 text-cyan-800",
    label: "Research Tool",
    Icon: Search,
  },
  ai: {
    wrapper: "border-indigo-200 bg-gradient-to-br from-white via-[#F7F5FF] to-indigo-50/85",
    iconBg: "bg-gradient-to-br from-[#8B70F5] to-[#5B6CFF] text-white",
    label: "AI Tool",
    Icon: Sparkles,
  },
  creative: {
    wrapper: "border-pink-200 bg-gradient-to-br from-white via-[#FFF7FB] to-purple-50/75",
    iconBg: "bg-pink-100 text-pink-700",
    label: "Creative Studio",
    Icon: Palette,
  },
  testing: {
    wrapper: "border-amber-200 bg-gradient-to-br from-white to-amber-50/70",
    iconBg: "bg-amber-100 text-amber-800",
    label: "Tracking QA",
    Icon: Activity,
  },
  deployment: {
    wrapper: "border-emerald-300 bg-gradient-to-br from-white via-emerald-50/55 to-[#F0EAFE]/65",
    iconBg: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white",
    label: "Deployment",
    Icon: Rocket,
  },
};

function WorkflowNodeInner({ data }: NodeProps<WorkflowFlowNode>) {
  const {
    spec,
    status,
    isHovered,
    isConnectedHighlight,
    isSelected,
    isStageActive = true,
    isRevealed = true,
    onInspectTool,
    onHoverNode,
  } = data;

  const style = KIND_STYLE[spec.kind];
  const statusMeta = WORKFLOW_STATUS_META[status];
  const Icon = style.Icon;

  const elevated = isHovered || isSelected || isConnectedHighlight;

  return (
    <div
      onMouseEnter={() => onHoverNode(spec.id)}
      onMouseLeave={() => onHoverNode(null)}
      onClick={(e) => {
        e.stopPropagation();
        onInspectTool(spec.toolIds, spec.primaryToolId, spec.id);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onInspectTool(spec.toolIds, spec.primaryToolId, spec.id);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${spec.title} (${style.label}) — status ${statusMeta.label}. Press Enter for details.`}
      className={`group relative w-[248px] cursor-pointer rounded-2xl border p-3.5 text-left transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-brand-purple ${
        style.wrapper
      } ${
        elevated
          ? "-translate-y-1 border-brand-purple shadow-[0_18px_40px_-10px_rgba(91,108,255,0.34)] ring-1 ring-brand-purple/35"
          : "shadow-[0_12px_28px_-12px_rgba(57,32,140,0.16)] hover:-translate-y-1 hover:border-brand-purple/70"
      } ${!isStageActive ? "opacity-35" : isRevealed ? "opacity-100" : "translate-y-2 opacity-25"}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-brand-purple"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-brand-electric"
      />

      {/* Top row: stage tag + status badge */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-md bg-brand-lavender/75 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-deep">
          Stage {spec.stageNumber}
        </span>

        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${statusMeta.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
          {statusMeta.label}
        </span>
      </div>

      {/* Main title row */}
      <div className="mt-2.5 flex items-start gap-2.5">
        <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-xs ${style.iconBg}`}>
          <Icon className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-brand-muted">
            {style.label}
          </div>
          <h4 className="font-display text-sm font-extrabold leading-snug text-brand-ink">
            {spec.title}
          </h4>
          <p className="text-[11px] font-semibold text-brand-purple">{spec.subtitle}</p>
        </div>
      </div>

      {/* Short explanation (brightens on hover) */}
      <p className="mt-2.5 line-clamp-2 text-[11px] leading-relaxed text-brand-muted group-hover:text-brand-ink">
        {spec.shortExplanation}
      </p>

      {/* Interactive tool pills or highlights */}
      {spec.toolIds.length > 1 ? (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {spec.toolIds.map((tId) => {
            const toolObj = WORKFLOW_TOOLS[tId];
            if (!toolObj) return null;
            return (
              <button
                key={tId}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspectTool(spec.toolIds, tId, spec.id);
                }}
                className="rounded-full border border-brand-lavender bg-white/90 px-2 py-0.5 text-[10px] font-bold text-brand-deep transition hover:border-brand-purple hover:bg-brand-lavender"
              >
                {toolObj.name}
              </button>
            );
          })}
        </div>
      ) : spec.highlights ? (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {spec.highlights.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#FAF8FF] px-2 py-0.5 text-[10px] font-semibold text-brand-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] font-extrabold uppercase tracking-wider text-brand-electric opacity-80 transition group-hover:opacity-100">
        <span>Click To Inspect</span>
        <Info className="h-3 w-3" />
      </div>
    </div>
  );
}

export const WorkflowNode = memo(WorkflowNodeInner);
