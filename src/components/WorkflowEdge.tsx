"use client";

import { BaseEdge, EdgeLabelRenderer, getBezierPath, type Edge, type EdgeProps } from "@xyflow/react";

export interface WorkflowEdgeData extends Record<string, unknown> {
  label?: string;
  variant?: "primary" | "branch" | "support";
  highlighted?: boolean;
  dimmed?: boolean;
  stageRevealed?: boolean;
}

export type WorkflowFlowEdge = Edge<WorkflowEdgeData, "workflow">;

export function WorkflowEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
}: EdgeProps<WorkflowFlowEdge>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: 0.34,
  });

  const highlighted = Boolean(data?.highlighted);
  const dimmed = Boolean(data?.dimmed);
  const variant = data?.variant || "primary";
  const stageRevealed = data?.stageRevealed ?? true;

  const strokeColor = highlighted
    ? "#5B6CFF"
    : variant === "support"
      ? "#A78BFA"
      : variant === "branch"
        ? "#8B70F5"
        : "#6D55E8";

  const strokeWidth = highlighted ? 3.2 : variant === "support" ? 1.8 : 2.3;
  const opacity = !stageRevealed ? 0.14 : dimmed ? 0.22 : highlighted ? 1 : variant === "support" ? 0.65 : 0.82;

  return (
    <>
      {/* Soft luminous under-glow when illuminated */}
      {highlighted ? (
        <path
          d={edgePath}
          fill="none"
          stroke="#8B70F5"
          strokeOpacity={0.28}
          strokeWidth={8}
          strokeLinecap="round"
        />
      ) : null}

      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        className={highlighted || variant === "primary" ? "workflow-edge-flow" : undefined}
        style={{
          stroke: strokeColor,
          strokeWidth,
          opacity,
          strokeDasharray: variant === "support" ? "4 5" : "8 6",
          transition: "opacity 260ms ease, stroke-width 220ms ease, stroke 220ms ease",
        }}
      />

      {data?.label ? (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: "none",
              opacity: dimmed ? 0.25 : 1,
            }}
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-xs transition ${
              highlighted
                ? "border-brand-electric bg-brand-electric text-white"
                : "border-brand-lavender bg-white/95 text-brand-deep"
            }`}
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}
