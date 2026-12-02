"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Controls,
  MiniMap,
  Background,
  MarkerType,
  useReactFlow,
  type NodeTypes,
  type EdgeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, MessageCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import {
  WORKFLOW_BENEFITS,
  WORKFLOW_EDGES,
  WORKFLOW_NODES,
  WORKFLOW_NODE_STATUSES,
  WORKFLOW_STAGES,
  type WorkflowStageId,
} from "@/data/workflow-data";
import { SITE_INFO } from "@/data/site-data";
import { WorkflowNode, type WorkflowFlowNode } from "./WorkflowNode";
import { WorkflowEdge, type WorkflowFlowEdge } from "./WorkflowEdge";
import { WorkflowLegend } from "./WorkflowLegend";
import { ToolDetailsModal } from "./ToolDetailsModal";
import { CreativeAngles } from "./CreativeAngles";
import { CampaignStage } from "./CampaignStage";

gsap.registerPlugin(ScrollTrigger);

const nodeTypes: NodeTypes = {
  workflowNode: WorkflowNode,
};

const edgeTypes: EdgeTypes = {
  workflow: WorkflowEdge,
};

const STAGE_ORDER: WorkflowStageId[] = [
  "stage-01",
  "stage-02",
  "stage-03",
  "stage-04",
  "stage-05",
  "stage-06",
  "stage-07",
];

function WorkflowDiagramCanvas({
  activeStage,
  revealedUpToIndex,
  hoveredNodeId,
  selectedNodeId,
  onHoverNode,
  onInspectTool,
  fitTrigger,
}: {
  activeStage: WorkflowStageId | "all";
  revealedUpToIndex: number;
  hoveredNodeId: string | null;
  selectedNodeId: string | null;
  onHoverNode: (nodeId: string | null) => void;
  onInspectTool: (toolIds: string[], activeToolId: string, nodeId?: string) => void;
  fitTrigger: number;
}) {
  const { fitView } = useReactFlow();

  // Compute connected nodes & edges for hover illumination
  const activeHighlightId = hoveredNodeId || selectedNodeId;
  const { highlightedNodeIds, highlightedEdgeIds } = useMemo(() => {
    const nSet = new Set<string>();
    const eSet = new Set<string>();
    if (activeHighlightId) {
      nSet.add(activeHighlightId);
      WORKFLOW_EDGES.forEach((edge) => {
        if (edge.source === activeHighlightId || edge.target === activeHighlightId) {
          eSet.add(edge.id);
          nSet.add(edge.source);
          nSet.add(edge.target);
        }
      });
    }
    return { highlightedNodeIds: nSet, highlightedEdgeIds: eSet };
  }, [activeHighlightId]);

  const nodes: WorkflowFlowNode[] = useMemo(() => {
    return WORKFLOW_NODES.map((spec) => {
      const stageIdx = STAGE_ORDER.indexOf(spec.stageId);
      const isStageActive = activeStage === "all" || spec.stageId === activeStage;
      const isRevealed = stageIdx <= revealedUpToIndex;

      return {
        id: spec.id,
        type: "workflowNode",
        position: spec.position,
        draggable: false,
        data: {
          spec,
          status: WORKFLOW_NODE_STATUSES[spec.id] || "PENDING",
          isHovered: hoveredNodeId === spec.id,
          isSelected: selectedNodeId === spec.id,
          isConnectedHighlight: highlightedNodeIds.has(spec.id),
          isStageActive,
          isRevealed,
          onHoverNode,
          onInspectTool: (toolIds, activeToolId, nodeId) =>
            onInspectTool(toolIds, activeToolId, nodeId),
        },
      };
    });
  }, [
    activeStage,
    revealedUpToIndex,
    hoveredNodeId,
    selectedNodeId,
    highlightedNodeIds,
    onHoverNode,
    onInspectTool,
  ]);

  const edges: WorkflowFlowEdge[] = useMemo(() => {
    return WORKFLOW_EDGES.map((edge) => {
      const srcNode = WORKFLOW_NODES.find((n) => n.id === edge.source);
      const tgtNode = WORKFLOW_NODES.find((n) => n.id === edge.target);
      const maxStageIdx = Math.max(
        STAGE_ORDER.indexOf(srcNode?.stageId || "stage-01"),
        STAGE_ORDER.indexOf(tgtNode?.stageId || "stage-01")
      );
      const stageMatch =
        activeStage === "all" ||
        srcNode?.stageId === activeStage ||
        tgtNode?.stageId === activeStage;

      const highlighted = highlightedEdgeIds.has(edge.id);
      const dimmed =
        (Boolean(activeHighlightId) && !highlighted) || !stageMatch;

      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: "workflow",
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: highlighted ? "#5B6CFF" : "#7B61FF",
          width: 16,
          height: 16,
        },
        data: {
          label: edge.label,
          variant: edge.variant,
          highlighted,
          dimmed,
          stageRevealed: maxStageIdx <= revealedUpToIndex,
        },
      };
    });
  }, [activeStage, activeHighlightId, highlightedEdgeIds, revealedUpToIndex]);

  // Smooth pan & zoom when switching stage filter or pressing Fit View
  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeStage === "all") {
        fitView({ duration: 550, padding: 0.14 });
      } else {
        const targetStage = WORKFLOW_STAGES.find((s) => s.id === activeStage);
        if (targetStage) {
          fitView({
            nodes: targetStage.nodeIds.map((id) => ({ id })),
            duration: 600,
            padding: 0.28,
          });
        }
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [activeStage, fitTrigger, fitView]);

  return (
    <div className="relative h-[540px] w-full overflow-hidden rounded-[32px] border border-brand-lavender bg-gradient-to-br from-[#FAF8FF] via-white to-[#F3EEFF]/60 shadow-soft lg:h-[620px]">
      {/* Subtle Top-Right Helper Pill */}
      <div className="pointer-events-none absolute right-4 top-4 z-10 hidden rounded-full border border-brand-lavender bg-white/90 px-3.5 py-1.5 text-[10px] font-bold text-brand-deep shadow-xs backdrop-blur-sm sm:inline-flex">
        Drag to Pan • Scroll / Controls to Zoom • Click Any Node To Inspect
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.14 }}
        minZoom={0.22}
        maxZoom={1.55}
        nodesConnectable={false}
        nodesDraggable={false}
        elementsSelectable
        panOnScroll={false}
        zoomOnScroll={false}
        proOptions={{ hideAttribution: true }}
        onPaneClick={() => onHoverNode(null)}
      >
        <Background color="#DCD2FA" gap={24} size={1.4} />
        <Controls showInteractive={false} position="bottom-left" />
        <MiniMap
          pannable
          zoomable
          position="bottom-right"
          className="!hidden !rounded-2xl !border !border-brand-lavender !bg-white/90 !shadow-soft md:!block"
          nodeColor={(n) => {
            const kind = (n.data as { spec?: { kind?: string } })?.spec?.kind;
            if (kind === "ai") return "#5B6CFF";
            if (kind === "creative") return "#EC4899";
            if (kind === "research") return "#06B6D4";
            if (kind === "deployment") return "#10B981";
            return "#8B70F5";
          }}
          maskColor="rgba(240, 234, 254, 0.55)"
        />
      </ReactFlow>
    </div>
  );
}

export function CampaignWorkflow() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);

  const [activeStage, setActiveStage] = useState<WorkflowStageId | "all">("all");
  const [revealedUpToIndex, setRevealedUpToIndex] = useState(6);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [fitTrigger, setFitTrigger] = useState(0);

  const [modalState, setModalState] = useState<{
    toolIds: string[];
    activeToolId: string | null;
    nodeId: string | null;
  }>({
    toolIds: [],
    activeToolId: null,
    nodeId: null,
  });

  const handleInspectTool = useCallback(
    (toolIds: string[], activeToolId: string, nodeId?: string) => {
      setModalState({
        toolIds,
        activeToolId,
        nodeId: nodeId || null,
      });
    },
    []
  );

  const closeModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, activeToolId: null }));
  }, []);

  // GSAP ScrollTrigger staggered entrance + progressive stage reveal on first view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setRevealedUpToIndex(6);
      return;
    }

    let stepTimer: ReturnType<typeof setInterval> | null = null;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-wf-intro]",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        }
      );

      if (canvasWrapRef.current) {
        ScrollTrigger.create({
          trigger: canvasWrapRef.current,
          start: "top 82%",
          once: true,
          onEnter: () => {
            setRevealedUpToIndex(0);
            let idx = 0;
            stepTimer = setInterval(() => {
              idx += 1;
              setRevealedUpToIndex(idx);
              if (idx >= STAGE_ORDER.length - 1 && stepTimer) {
                clearInterval(stepTimer);
                stepTimer = null;
              }
            }, 260);
          },
        });
      }
    }, sectionRef);

    return () => {
      ctx.revert();
      if (stepTimer) clearInterval(stepTimer);
    };
  }, []);

  // Optional guided walkthrough player stepping smoothly Stage 01 -> 07
  useEffect(() => {
    if (!isPlaying) return;
    let step = 0;
    setActiveStage(STAGE_ORDER[0]);
    setRevealedUpToIndex(6);

    const interval = setInterval(() => {
      step += 1;
      if (step >= STAGE_ORDER.length) {
        setActiveStage("all");
        setIsPlaying(false);
        return;
      }
      setActiveStage(STAGE_ORDER[step]);
    }, 2400);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const scrollToDiagram = () => {
    canvasWrapRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setActiveStage("all");
    setIsPlaying(true);
  };

  return (
    <section
      ref={sectionRef}
      id="campaign-intelligence"
      className="relative overflow-hidden border-t border-brand-lavender bg-gradient-to-b from-[#FAF8FF] via-white to-[#F5F0FF]/55 py-20 sm:py-28"
    >
      {/* Ambient light lavender accents */}
      <div
        className="pointer-events-none absolute -left-24 top-20 h-80 w-80 rounded-full bg-brand-purple/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-40 h-80 w-80 rounded-full bg-brand-cyan/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* 1. SECTION IDENTITY */}
        <div className="mx-auto max-w-4xl text-center">
          <div data-wf-intro className="inline-flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full bg-brand-lavender px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-widest text-brand-deep">
              OUR ADVERTISING WORKFLOW
            </span>
            <span className="rounded-full border border-brand-purple/25 bg-white px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-widest text-brand-purple">
              THE AD-VRIDHI CAMPAIGN INTELLIGENCE SYSTEM
            </span>
          </div>

          <h2
            data-wf-intro
            className="mt-5 font-display text-3xl font-extrabold tracking-tight text-brand-ink sm:text-5xl"
          >
            Every Great Campaign Starts With Intelligent Decisions.
          </h2>

          <p
            data-wf-intro
            className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-brand-muted sm:text-lg"
          >
            We combine audience intelligence, competitive research, AI-powered creative production and performance analytics to develop advertising campaigns with a structured, data-driven approach.
          </p>

          <div data-wf-intro className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={scrollToDiagram}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-purple to-brand-electric px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-soft transition hover:-translate-y-0.5"
            >
              <span>Explore Our Process</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 2. INTERACTIVE LEGEND + REACT FLOW WORKFLOW CANVAS */}
        <div ref={canvasWrapRef} className="mt-12 space-y-5">
          <WorkflowLegend
            activeStage={activeStage}
            isPlaying={isPlaying}
            onSelectStage={(stage) => {
              setIsPlaying(false);
              setActiveStage(stage);
            }}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onResetView={() => {
              setIsPlaying(false);
              setActiveStage("all");
              setFitTrigger((n) => n + 1);
            }}
          />

          <ReactFlowProvider>
            <WorkflowDiagramCanvas
              activeStage={activeStage}
              revealedUpToIndex={revealedUpToIndex}
              hoveredNodeId={hoveredNodeId}
              selectedNodeId={modalState.nodeId}
              onHoverNode={setHoveredNodeId}
              onInspectTool={handleInspectTool}
              fitTrigger={fitTrigger}
            />
          </ReactFlowProvider>

          {/* Accuracy & Platform Distinction Note */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-lavender bg-white/85 px-5 py-3 text-xs text-brand-muted">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-purple" />
              <span>
                Methodology map distinguishes human strategy &amp; third-party platforms. Tools are selected per campaign objective and ad-spend scale.
              </span>
            </div>
            <span className="font-bold text-brand-deep">Click any tool or stage to inspect details</span>
          </div>
        </div>

        {/* 3. FOUR CREATIVE ANGLES VISUAL MATRIX */}
        <CreativeAngles onInspectTool={handleInspectTool} />

        {/* 4. MOBILE & STAGE-BY-STAGE EXPLORER + STAGE 07 CHECKLIST */}
        <CampaignStage onInspectTool={handleInspectTool} />

        {/* 5. CLIENT-FACING EXPLANATION: WHY OUR PROCESS MATTERS */}
        <div className="mt-14">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-brand-lavender px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-deep">
              Client Methodology Advantage
            </span>
            <h3 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
              Why Our Process Matters.
            </h3>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_BENEFITS.map((item, idx) => (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-3xl border border-brand-lavender bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:border-brand-purple/40"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-purple to-brand-electric font-display text-xs font-extrabold text-white">
                    0{idx + 1}
                  </span>
                  <h4 className="mt-3.5 font-display text-base font-extrabold text-brand-ink">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-brand-muted">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. FINAL SECTION CTA */}
        <div className="mt-14 overflow-hidden rounded-[36px] bg-gradient-to-r from-[#39208C] via-[#8B70F5] to-[#5B6CFF] px-6 py-12 text-center text-white shadow-soft sm:px-12 sm:py-16">
          <div className="mx-auto max-w-3xl">
            <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your Next Campaign Deserves a Smarter Strategy.
            </h3>
            <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              Let&apos;s build an advertising strategy backed by research, creative intelligence and structured execution.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Link
                href="/contact?service=Performance+Marketing"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-brand-deep shadow-lg transition hover:bg-brand-lavender"
              >
                <span>PLAN MY CAMPAIGN</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={SITE_INFO.founder.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <MessageCircle className="h-4 w-4" />
                <span>TALK TO OUR STRATEGIST</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Tool / Process Node Inspection Modal */}
      <ToolDetailsModal
        toolIds={modalState.toolIds}
        activeToolId={modalState.activeToolId}
        nodeId={modalState.nodeId}
        onSelectToolId={(id) => setModalState((prev) => ({ ...prev, activeToolId: id }))}
        onClose={closeModal}
      />
    </section>
  );
}
