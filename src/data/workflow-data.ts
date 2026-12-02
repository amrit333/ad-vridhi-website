export type WorkflowStatus = "PENDING" | "ONGOING" | "COMPLETE";

export type WorkflowNodeKind =
  | "process"
  | "research"
  | "ai"
  | "creative"
  | "testing"
  | "deployment";

export type WorkflowStageId =
  | "stage-01"
  | "stage-02"
  | "stage-03"
  | "stage-04"
  | "stage-05"
  | "stage-06"
  | "stage-07";

/**
 * Central editable status configuration for all workflow nodes.
 * Update statuses deterministically here instead of hardcoding inside components.
 */
export const WORKFLOW_NODE_STATUSES: Record<string, WorkflowStatus> = {
  "meta-platform": "COMPLETE",
  "bigspy-research": "COMPLETE",
  "audience-insights": "COMPLETE",
  "branch-trends-gpt": "COMPLETE",
  "branch-semrush-similarweb": "COMPLETE",
  "sub-geographic": "COMPLETE",
  "sub-demographic": "COMPLETE",
  "campaign-design": "COMPLETE",
  "budget-design": "ONGOING",
  "revealbot-ai": "ONGOING",
  "smartly-io": "ONGOING",
  "options-design": "ONGOING",
  "albert-ai": "ONGOING",
  "madgicx-ai-s3": "ONGOING",
  "ad-set-design": "ONGOING",
  "meta-advantage-plus": "ONGOING",
  "madgicx-ai-s4": "ONGOING",
  "ad-design": "ONGOING",
  "angle-funny": "COMPLETE",
  "angle-salary": "COMPLETE",
  "angle-anime": "PENDING",
  "angle-monster": "PENDING",
  "marpipe-hunch": "PENDING",
  "motion-adcreative": "PENDING",
  "tracking-pixel": "PENDING",
  "campaign-deployment": "PENDING",
};

export interface WorkflowToolDetail {
  id: string;
  name: string;
  category: string;
  stageLabel: string;
  stageId: WorkflowStageId;
  purpose: string;
  howWeUseIt: string[];
  output: string;
  note?: string;
}

export interface WorkflowNodeSpec {
  id: string;
  stageId: WorkflowStageId;
  stageNumber: string;
  title: string;
  subtitle: string;
  kind: WorkflowNodeKind;
  position: { x: number; y: number };
  shortExplanation: string;
  toolIds: string[];
  primaryToolId: string;
  highlights?: string[];
  isChecklistTrigger?: boolean;
}

export interface WorkflowEdgeSpec {
  id: string;
  source: string;
  target: string;
  label?: string;
  variant?: "primary" | "branch" | "support";
}

export interface CreativeAngleSpec {
  id: string;
  nodeId: string;
  title: string;
  hookType: string;
  description: string;
  sampleHook: string;
  formats: string[];
  accentBg: string;
  borderClass: string;
  badgeClass: string;
  emoji: string;
}

export interface WorkflowStageSummary {
  id: WorkflowStageId;
  number: string;
  title: string;
  tagline: string;
  nodeIds: string[];
}

export const WORKFLOW_STATUS_META: Record<
  WorkflowStatus,
  { label: string; dotClass: string; badgeClass: string; description: string }
> = {
  PENDING: {
    label: "PENDING",
    dotClass: "bg-slate-400",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
    description: "Queued next in campaign rollout",
  },
  ONGOING: {
    label: "ONGOING",
    dotClass: "bg-amber-500",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    description: "Active planning, setup & optimisation",
  },
  COMPLETE: {
    label: "COMPLETE",
    dotClass: "bg-emerald-500",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    description: "Verified research & baseline established",
  },
};

export const WORKFLOW_TOOLS: Record<string, WorkflowToolDetail> = {
  "meta-ads-manager": {
    id: "meta-ads-manager",
    name: "Meta Ads Manager / Meta Business Suite",
    category: "Core Advertising Platform",
    stageLabel: "Stage 01 — Campaign Research",
    stageId: "stage-01",
    purpose:
      "Starting operational workspace for reviewing account history, campaign objectives, Business Suite assets, and Meta Ads Library benchmarks before structuring a new campaign.",
    howWeUseIt: [
      "Audit past ad account metrics, pixel events, and page engagement health.",
      "Review Meta Ads Library benchmarks across target industry niches.",
      "Establish campaign objective alignment (Leads, Conversions, or Traffic).",
    ],
    output: "Verified account readiness baseline and initial competitor observation notes.",
  },
  "bigspy-ai": {
    id: "bigspy-ai",
    name: "BIGSPY AI",
    category: "Advertising Research",
    stageLabel: "Stage 01 — Campaign Research",
    stageId: "stage-01",
    purpose:
      "Competitor advertising research, creative discovery, and identifying advertising approaches worth investigating across Meta Ads Library and paid social placements.",
    howWeUseIt: [
      "Filter competitor ads by longevity, format (Reels, Stories, Carousel), and engagement signals.",
      "Inspect recurring hooks, CTAs, and offer structures used by top advertisers.",
      "Log winning visual patterns so our creative strategy starts informed, not guessed.",
    ],
    output: "A curated library of competitor creative references and campaign insights for strategic planning.",
  },
  "meta-audience-insights": {
    id: "meta-audience-insights",
    name: "Meta Audience Insights",
    category: "Audience Intelligence",
    stageLabel: "Stage 02 — Audience Research",
    stageId: "stage-02",
    purpose:
      "Primary Meta audience discovery step to map demographics, interests, page affinities, geographic concentration, and potential audience reach before segmentation.",
    howWeUseIt: [
      "Validate core interest clusters alongside broader targeting cohorts.",
      "Cross-check geographic & demographic distribution against historical CRM buyers.",
      "Feed verified geographic and demographic insights directly into Campaign Design.",
    ],
    output: "Structured Geographic Data and Demographic Research briefs for campaign targeting.",
  },
  "google-trends": {
    id: "google-trends",
    name: "GOOGLE TRENDS",
    category: "Market Research",
    stageLabel: "Stage 02 — Audience Research (Branch A)",
    stageId: "stage-02",
    purpose: "Understanding search interest, seasonality curves, and discovering rising topic trends.",
    howWeUseIt: [
      "Compare regional search momentum across target cities and states.",
      "Spot seasonal demand peaks to time ad budget bursts effectively.",
      "Discover breakout related queries that shape fresh ad hooks.",
    ],
    output: "Trend insights, regional demand heat signals, and timely campaign opportunities.",
  },
  chatgpt: {
    id: "chatgpt",
    name: "CHATGPT",
    category: "AI Research & Strategy",
    stageLabel: "Stage 02 — Audience Research (Branch A)",
    stageId: "stage-02",
    purpose:
      "Audience research assistance, campaign brainstorming, copywriting frameworks, and creative angle exploration.",
    howWeUseIt: [
      "Synthesise buyer pain points, objections, and desired transformations into hook matrices.",
      "Draft multiple messaging variants per audience persona for strategist review.",
      "Refine Value Proposition angles before creative scripting begins.",
    ],
    output: "Research-supported campaign ideas, hook variations, and structured messaging directions.",
  },
  semrush: {
    id: "semrush",
    name: "SEMRUSH",
    category: "SEO & Competitive Intelligence",
    stageLabel: "Stage 02 — Audience Research (Branch B)",
    stageId: "stage-02",
    purpose:
      "Competitor research, keyword intelligence, paid/organic search overlap analysis, and market demand mapping.",
    howWeUseIt: [
      "Inspect competitor landing pages and high-intent search queries driving traffic.",
      "Identify keyword gaps and language customers actively search before converting.",
      "Align ad messaging with high-converting landing page terminology.",
    ],
    output: "Competitor positioning benchmarks and high-intent search intelligence.",
  },
  similarweb: {
    id: "similarweb",
    name: "SIMILARWEB",
    category: "Digital Intelligence",
    stageLabel: "Stage 02 — Audience Research (Branch B)",
    stageId: "stage-02",
    purpose:
      "Website traffic intelligence, acquisition channel mix benchmarks, and competitor audience research where data is available.",
    howWeUseIt: [
      "Analyse top traffic countries/regions to reinforce Geographic Data planning.",
      "Review competitor referral, social, and paid search share ratios.",
      "Spot untapped audience regions before finalising geo-targeted ad sets.",
    ],
    output: "Additional geographic market share and competitor traffic insights.",
  },
  "geographic-demographic": {
    id: "geographic-demographic",
    name: "Geographic & Demographic Intelligence",
    category: "Audience Segmentation Output",
    stageLabel: "Stage 02 — Audience Research Sub-Stages",
    stageId: "stage-02",
    purpose:
      "Synthesising Branch A (Trends + AI Messaging) and Branch B (SEMrush + Similarweb Market Data) into actionable location tiers and demographic segments.",
    howWeUseIt: [
      "Separate metro vs Tier-2 regional targeting tiers based on purchasing intent and CPC efficiency.",
      "Map age brackets, gender splits, and language preferences directly to creative variations.",
    ],
    output: "Clean targeting matrices ready for Campaign Design & Ad Set architecture.",
  },
  "campaign-design-hub": {
    id: "campaign-design-hub",
    name: "CAMPAIGN DESIGN",
    category: "Strategic Architecture",
    stageLabel: "Stage 03 — Campaign Design",
    stageId: "stage-03",
    purpose:
      "Translating audience intelligence into structured budget allocation rules and testing architectures across two dedicated branches: Budget Design and Options & Design.",
    howWeUseIt: [
      "Separate prospecting, retargeting, and creative-testing budgets intentionally.",
      "Select appropriate AI-assisted rule engines and option workflows when campaign scale warrants them.",
    ],
    output: "Complete blueprint covering spend guardrails, bidding logic, and test variants.",
  },
  "revealbot-ai": {
    id: "revealbot-ai",
    name: "REVEALBOT AI",
    category: "Advertising Automation",
    stageLabel: "Stage 03 — Campaign Design (Budget Branch)",
    stageId: "stage-03",
    purpose: "Supporting automated advertising rules, budget guardrails, and pacing workflows.",
    howWeUseIt: [
      "Design rule criteria for pausing underperforming ad sets when CPL crosses threshold.",
      "Establish controlled budget scale-up steps on proven winning ad sets.",
    ],
    output: "Documented rule-based budget protection and automated scaling workflows.",
    note: "Selected per campaign scale and client ad-spend complexity; not forced onto starter budgets.",
  },
  "smartly-io": {
    id: "smartly-io",
    name: "SMARTLY.IO",
    category: "Advertising Automation",
    stageLabel: "Stage 03 — Campaign Design (Budget Branch)",
    stageId: "stage-03",
    purpose:
      "Supporting cross-campaign budget orchestration, creative automation templates, and enterprise optimisation workflows.",
    howWeUseIt: [
      "Model structured budget reallocation workflows across high-performing placements.",
      "Standardise feed/template-driven creative automation for multi-SKU or multi-region campaigns.",
    ],
    output: "Scalable budget distribution and dynamic ad template governance.",
    note: "Evaluated for multi-market or high-volume accounts; core campaigns run natively inside Meta Ads Manager.",
  },
  "albert-ai": {
    id: "albert-ai",
    name: "ALBERT AI",
    category: "AI Advertising",
    stageLabel: "Stage 03 — Campaign Design (Options Branch)",
    stageId: "stage-03",
    purpose: "AI-assisted advertising campaign optimisation, cross-channel experimentation, and marketing automation.",
    howWeUseIt: [
      "Explore multi-variate audience and channel combinations during option planning.",
      "Evaluate micro-segment performance hypotheses faster than manual trial-and-error.",
    ],
    output: "Structured campaign option matrices and testing priorities.",
    note: "Third-party automation capabilities supplement—never replace—human strategic review at Ad-Vridhi.",
  },
  "madgicx-ai": {
    id: "madgicx-ai",
    name: "MADGICX AI",
    category: "Meta Advertising Intelligence",
    stageLabel: "Stages 03 & 04 — Options & Ad Set Intelligence",
    stageId: "stage-04",
    purpose: "Meta-focused audience insights, funnel-stage segmentation, creative diagnostics, and ad analytics.",
    howWeUseIt: [
      "Examine full-funnel audience overlap (Acquisition vs Re-engagement vs Retargeting).",
      "Inspect thumbstop ratios and hold rates by audience segment during ad set design.",
    ],
    output: "Refined Meta audience segments, placement insights, and tactical ad-set rules.",
  },
  "meta-advantage-plus": {
    id: "meta-advantage-plus",
    name: "META ADVANTAGE+",
    category: "Meta Advertising",
    stageLabel: "Stage 04 — Ad Set Design",
    stageId: "stage-04",
    purpose: "Meta's native machine-learning campaign delivery, placement, and audience expansion capabilities.",
    howWeUseIt: [
      "Pair Advantage+ placements with aspect-ratio-native creatives (9:16 Reels/Stories + 1:1/4:5 Feed).",
      "Compare Advantage+ broad delivery against curated Custom & Lookalike Ad Sets via clean A/B tests.",
    ],
    output: "Balanced Ad Set structure combining algorithmic reach with controlled audience tests.",
  },
  "ad-set-architecture": {
    id: "ad-set-architecture",
    name: "AD SET DESIGN",
    category: "Execution Structure",
    stageLabel: "Stage 04 — Ad Set Design",
    stageId: "stage-04",
    purpose:
      "Finalising audience selection, placement mapping, campaign naming taxonomy, budget distribution, and conversion optimisation settings.",
    howWeUseIt: [
      "Map Custom & Lookalike Audiences alongside Advantage+ cohorts cleanly.",
      "Lock attribution windows, optimisation events, and daily vs lifetime budget splits.",
    ],
    output: "Ready-to-populate Ad Set hierarchy across testing and scaling layers.",
  },
  "ad-creative-studio": {
    id: "ad-creative-studio",
    name: "AD DESIGN & CREATIVE ANGLES",
    category: "Creative Production",
    stageLabel: "Stage 05 — Ad Creative Design",
    stageId: "stage-05",
    purpose:
      "Designing distinct visual creative concepts—Funny, Salary, Anime, and Cute Monster angles—tailored to the target audience and campaign objective rather than relying on one generic ad.",
    howWeUseIt: [
      "Script and design at least 3–4 distinct creative angles so the algorithm can test genuinely different hooks.",
      "Produce native 9:16 vertical cuts for Reels/Stories alongside clean Feed cards.",
    ],
    output: "Multi-angle creative pack ready for automated variation and predictive evaluation.",
  },
  "marpipe-hunch": {
    id: "marpipe-hunch",
    name: "MARPIPE / HUNCH",
    category: "Creative Automation",
    stageLabel: "Stage 05 — Ad Creative Design",
    stageId: "stage-05",
    purpose:
      "Producing and organising structured creative variations—varying backgrounds, headlines, visual arrangements, and aspect ratios across Reels, Stories, and Feed.",
    howWeUseIt: [
      "Generate systematic modular variations (background colour x hook headline x visual angle).",
      "Export placement-safe versions optimised separately for Reels, Stories, and Feed.",
    ],
    output: "Cleanly labelled multi-variant creative batches structured for fair multivariate testing.",
  },
  "motion-app": {
    id: "motion-app",
    name: "MOTION APP",
    category: "Creative Analytics",
    stageLabel: "Stage 05 — Ad Creative Design",
    stageId: "stage-05",
    purpose: "Analysing creative thumbstop rate, hold rate, and element-level visual performance insights.",
    howWeUseIt: [
      "Review first-3-second hook retention vs CTA click-through metrics visually.",
      "Brief the next sprint of creative iterations using winning visual hook patterns.",
    ],
    output: "Visual creative performance scorecards bridging media buyers and designers.",
  },
  "adcreative-ai": {
    id: "adcreative-ai",
    name: "ADCREATIVE.AI",
    category: "AI Creative Generation",
    stageLabel: "Stage 05 — Ad Creative Design",
    stageId: "stage-05",
    purpose:
      "Generating rapid static/social creative drafts and reviewing predictive creative scoring where supported prior to live A/B testing.",
    howWeUseIt: [
      "Rapidly explore layout hierarchies and copy pairings alongside custom human-crafted designs.",
      "Pre-screen creative variations for visual clarity and contrast before spending ad budget.",
    ],
    output: "Pre-vetted creative candidates ready for tracking verification and live test launch.",
  },
  "pixel-tracking": {
    id: "pixel-tracking",
    name: "TEST OF META PIXEL AND ANALYSIS",
    category: "Tracking & Analytics Verification",
    stageLabel: "Stage 06 — Tracking & Analysis",
    stageId: "stage-06",
    purpose:
      "End-to-end verification of Meta Pixel events, UTM parameters, landing page load speed, GA4 event parity, and conversion firing before live spend begins.",
    howWeUseIt: [
      "Run Meta Pixel Helper & Events Manager Test Events across form submissions and WhatsApp CTAs.",
      "Verify landing page mobile responsiveness and UTM parameter handoff into Google Analytics 4.",
    ],
    output: "100% verified conversion telemetry so every rupee spent reports accurate CPL/ROAS.",
  },
  "campaign-deployment": {
    id: "campaign-deployment",
    name: "CAMPAIGN DEPLOYMENT",
    category: "Final Launch Governance",
    stageLabel: "Stage 07 — Deployment",
    stageId: "stage-07",
    purpose:
      "Structured 6-point pre-launch sign-off ensuring campaign structure, creatives, tracking, placements, and budgets are verified before going live.",
    howWeUseIt: [
      "Complete final human QA across every campaign, ad set, creative, and pixel event.",
      "Monitor first 48–72 hour learning phase signals and review initial cost-per-result trends.",
    ],
    output: "Live, fully tracked advertising campaign ready for continuous weekly optimisation.",
  },
};

export const CREATIVE_ANGLES: CreativeAngleSpec[] = [
  {
    id: "angle-funny",
    nodeId: "angle-funny",
    title: "Funny Angle",
    hookType: "Relatable Pattern Interrupt",
    description:
      "Lighthearted, self-aware industry scenarios that disarm ad fatigue in the first 2 seconds and drive high share & comment engagement.",
    sampleHook: "POV: Checking ad analytics at 2 AM vs waking up to qualified DMs.",
    formats: ["Reels 9:16", "Meme Feed"],
    accentBg: "from-amber-50 to-orange-50/70",
    borderClass: "border-amber-200 hover:border-amber-400",
    badgeClass: "bg-amber-100 text-amber-800",
    emoji: "😄",
  },
  {
    id: "angle-salary",
    nodeId: "angle-salary",
    title: "Salary Angle",
    hookType: "ROI & Career / Value Proof",
    description:
      "Outcome-driven messaging framing tangible financial return, career upside, or cost savings tailored for high-intent decision makers.",
    sampleHook: "How structured skills & measurable ROI bridge the gap in 8 weeks.",
    formats: ["Stories", "Carousel Feed"],
    accentBg: "from-blue-50 to-indigo-50/70",
    borderClass: "border-blue-200 hover:border-blue-400",
    badgeClass: "bg-blue-100 text-blue-800",
    emoji: "💼",
  },
  {
    id: "angle-anime",
    nodeId: "angle-anime",
    title: "Anime Angle",
    hookType: "Stylized Visual Storytelling",
    description:
      "Expressive animated framing and bold kinetic pacing engineered to stop younger digital-native scrollers in saturated Reels feeds.",
    sampleHook: "Dynamic illustrated transformation cut into crisp 15s vertical storytelling.",
    formats: ["Reels 9:16", "YouTube Shorts"],
    accentBg: "from-purple-50 to-pink-50/70",
    borderClass: "border-purple-200 hover:border-brand-purple",
    badgeClass: "bg-brand-lavender text-brand-deep",
    emoji: "⚡",
  },
  {
    id: "angle-monster",
    nodeId: "angle-monster",
    title: "Cute Monster Angle",
    hookType: "Mascot Character Hook",
    description:
      "Friendly 3D character mascots representing common customer struggles or brand helpers, boosting recall and approachable brand affinity.",
    sampleHook: "Meet your friendly growth helper tackling slow leads & messy funnels.",
    formats: ["Reels", "Stories", "Feed"],
    accentBg: "from-teal-50 to-cyan-50/70",
    borderClass: "border-teal-200 hover:border-teal-400",
    badgeClass: "bg-teal-100 text-teal-800",
    emoji: "👾",
  },
];

export const DEPLOYMENT_CHECKLIST = [
  "Campaign structure reviewed",
  "Creative assets approved",
  "Tracking checked",
  "Audience and placements verified",
  "Budget settings reviewed",
  "Campaign published",
];

export const WORKFLOW_STAGES: WorkflowStageSummary[] = [
  {
    id: "stage-01",
    number: "01",
    title: "Campaign Research",
    tagline: "Meta Ads Manager / Business Suite + Ads Library Testing & BigSpy AI",
    nodeIds: ["meta-platform", "bigspy-research"],
  },
  {
    id: "stage-02",
    number: "02",
    title: "Audience Research",
    tagline: "Meta Audience Insights branching into Trends + ChatGPT & SEMrush + Similarweb",
    nodeIds: [
      "audience-insights",
      "branch-trends-gpt",
      "branch-semrush-similarweb",
      "sub-geographic",
      "sub-demographic",
    ],
  },
  {
    id: "stage-03",
    number: "03",
    title: "Campaign Design",
    tagline: "Budget Design (Revealbot AI -> Smartly.io) & Options Design (Albert AI -> Madgicx AI)",
    nodeIds: [
      "campaign-design",
      "budget-design",
      "revealbot-ai",
      "smartly-io",
      "options-design",
      "albert-ai",
      "madgicx-ai-s3",
    ],
  },
  {
    id: "stage-04",
    number: "04",
    title: "Ad Set Design",
    tagline: "Targeting, placements & spend split supported by Meta Advantage+ & Madgicx AI",
    nodeIds: ["ad-set-design", "meta-advantage-plus", "madgicx-ai-s4"],
  },
  {
    id: "stage-05",
    number: "05",
    title: "Ad Creative Design",
    tagline: "4 creative angles + Marpipe/Hunch variations + Motion App / AdCreative.ai",
    nodeIds: [
      "ad-design",
      "angle-funny",
      "angle-salary",
      "angle-anime",
      "angle-monster",
      "marpipe-hunch",
      "motion-adcreative",
    ],
  },
  {
    id: "stage-06",
    number: "06",
    title: "Tracking & Analysis",
    tagline: "Meta Pixel verification, conversion events, landing page QA & GA4 analytics",
    nodeIds: ["tracking-pixel"],
  },
  {
    id: "stage-07",
    number: "07",
    title: "Campaign Deployment",
    tagline: "6-step launch QA checklist & controlled campaign go-live",
    nodeIds: ["campaign-deployment"],
  },
];

export const WORKFLOW_NODES: WorkflowNodeSpec[] = [
  // STAGE 01
  {
    id: "meta-platform",
    stageId: "stage-01",
    stageNumber: "01",
    title: "Meta Ads Manager / Meta Business Suite",
    subtitle: "Starting Platform Workspace",
    kind: "process",
    position: { x: 0, y: 185 },
    shortExplanation: "Account baseline audit, campaign objective selection & Meta Business Suite review.",
    toolIds: ["meta-ads-manager"],
    primaryToolId: "meta-ads-manager",
  },
  {
    id: "bigspy-research",
    stageId: "stage-01",
    stageNumber: "01",
    title: "Ads Library Testing & BigSpy AI",
    subtitle: "Competitor Ad Research",
    kind: "research",
    position: { x: 310, y: 185 },
    shortExplanation: "Competitor ad research, creative inspiration, angle discovery & winning pattern spotting.",
    toolIds: ["bigspy-ai"],
    primaryToolId: "bigspy-ai",
    highlights: ["Competitor hooks", "Creative longevity", "Winning patterns"],
  },

  // STAGE 02
  {
    id: "audience-insights",
    stageId: "stage-02",
    stageNumber: "02",
    title: "Audience Research",
    subtitle: "Meta Audience Insights",
    kind: "process",
    position: { x: 630, y: 185 },
    shortExplanation: "Core interest & audience validation before branching into trend & market intelligence.",
    toolIds: ["meta-audience-insights"],
    primaryToolId: "meta-audience-insights",
  },
  {
    id: "branch-trends-gpt",
    stageId: "stage-02",
    stageNumber: "02A",
    title: "Google Trends + ChatGPT",
    subtitle: "Search Trends & Messaging AI",
    kind: "ai",
    position: { x: 950, y: 35 },
    shortExplanation: "Search interest research, trend discovery, pain-point mapping & angle brainstorming.",
    toolIds: ["google-trends", "chatgpt"],
    primaryToolId: "chatgpt",
    highlights: ["Search momentum", "Pain points", "Messaging hooks"],
  },
  {
    id: "branch-semrush-similarweb",
    stageId: "stage-02",
    stageNumber: "02B",
    title: "SEMrush + Similarweb",
    subtitle: "Competitive & Geo Intelligence",
    kind: "research",
    position: { x: 950, y: 320 },
    shortExplanation: "Competitor audience insights, top locations, traffic mix & geographic demand research.",
    toolIds: ["semrush", "similarweb"],
    primaryToolId: "semrush",
    highlights: ["Top locations", "Keyword intent", "Competitor share"],
  },
  {
    id: "sub-geographic",
    stageId: "stage-02",
    stageNumber: "02.1",
    title: "Geographic Data",
    subtitle: "Location & Tier Mapping",
    kind: "process",
    position: { x: 1270, y: 65 },
    shortExplanation: "Region, city-tier & high-intent territory segmentation from search and traffic data.",
    toolIds: ["geographic-demographic"],
    primaryToolId: "geographic-demographic",
  },
  {
    id: "sub-demographic",
    stageId: "stage-02",
    stageNumber: "02.2",
    title: "Demographic Research",
    subtitle: "Age, Persona & Intent Cohorts",
    kind: "process",
    position: { x: 1270, y: 295 },
    shortExplanation: "Persona age, language, and buyer motivation breakdown feeding campaign planning.",
    toolIds: ["geographic-demographic"],
    primaryToolId: "geographic-demographic",
  },

  // STAGE 03
  {
    id: "campaign-design",
    stageId: "stage-03",
    stageNumber: "03",
    title: "CAMPAIGN DESIGN",
    subtitle: "Central Architecture Hub",
    kind: "process",
    position: { x: 1585, y: 185 },
    shortExplanation: "Unified architecture splitting into Budget Design and Options & Design workflows.",
    toolIds: ["campaign-design-hub"],
    primaryToolId: "campaign-design-hub",
  },
  {
    id: "budget-design",
    stageId: "stage-03",
    stageNumber: "03A",
    title: "Budget Design",
    subtitle: "Allocation & Pacing Branch",
    kind: "process",
    position: { x: 1900, y: 35 },
    shortExplanation: "Prospecting vs retargeting spend split and budget optimisation guardrails.",
    toolIds: ["campaign-design-hub"],
    primaryToolId: "campaign-design-hub",
  },
  {
    id: "revealbot-ai",
    stageId: "stage-03",
    stageNumber: "03A",
    title: "Revealbot AI",
    subtitle: "Automated Budget Rules",
    kind: "ai",
    position: { x: 2195, y: 35 },
    shortExplanation: "Automated rules for CPL thresholds, pacing safety & controlled scaling workflows.",
    toolIds: ["revealbot-ai"],
    primaryToolId: "revealbot-ai",
  },
  {
    id: "smartly-io",
    stageId: "stage-03",
    stageNumber: "03A",
    title: "Smartly.io",
    subtitle: "Campaign Automation",
    kind: "ai",
    position: { x: 2485, y: 35 },
    shortExplanation: "Automated campaign management, budget workflows & creative template orchestration.",
    toolIds: ["smartly-io"],
    primaryToolId: "smartly-io",
  },
  {
    id: "options-design",
    stageId: "stage-03",
    stageNumber: "03B",
    title: "Options and Design",
    subtitle: "Variations & Bid Options",
    kind: "process",
    position: { x: 1900, y: 325 },
    shortExplanation: "Campaign option planning, testing matrices & audience/creative combinations.",
    toolIds: ["campaign-design-hub"],
    primaryToolId: "campaign-design-hub",
  },
  {
    id: "albert-ai",
    stageId: "stage-03",
    stageNumber: "03B",
    title: "Albert AI",
    subtitle: "AI Campaign Optimisation",
    kind: "ai",
    position: { x: 2195, y: 325 },
    shortExplanation: "AI-assisted campaign optimisation workflows and multi-variation hypothesis exploration.",
    toolIds: ["albert-ai"],
    primaryToolId: "albert-ai",
  },
  {
    id: "madgicx-ai-s3",
    stageId: "stage-03",
    stageNumber: "03B",
    title: "Madgicx AI",
    subtitle: "Optimisation Intelligence",
    kind: "ai",
    position: { x: 2485, y: 325 },
    shortExplanation: "Audience & creative performance optimisation workflows feeding Ad Set selection.",
    toolIds: ["madgicx-ai"],
    primaryToolId: "madgicx-ai",
  },

  // STAGE 04
  {
    id: "meta-advantage-plus",
    stageId: "stage-04",
    stageNumber: "04",
    title: "Meta Advantage+",
    subtitle: "Supporting Platform",
    kind: "ai",
    position: { x: 2805, y: 10 },
    shortExplanation: "Meta's automated placement & delivery optimisation alongside structured tests.",
    toolIds: ["meta-advantage-plus"],
    primaryToolId: "meta-advantage-plus",
  },
  {
    id: "ad-set-design",
    stageId: "stage-04",
    stageNumber: "04",
    title: "AD SET DESIGN",
    subtitle: "Structure, Placements & Spend",
    kind: "process",
    position: { x: 2805, y: 185 },
    shortExplanation: "Audience selection, placement planning, budget distribution & conversion settings.",
    toolIds: ["ad-set-architecture", "meta-advantage-plus", "madgicx-ai"],
    primaryToolId: "ad-set-architecture",
    highlights: ["Audiences", "Placements", "Optimisation"],
  },
  {
    id: "madgicx-ai-s4",
    stageId: "stage-04",
    stageNumber: "04",
    title: "Madgicx AI",
    subtitle: "Ad Set Insights Support",
    kind: "ai",
    position: { x: 2805, y: 355 },
    shortExplanation: "Acquisition vs retargeting cohort diagnostics supporting ad set configuration.",
    toolIds: ["madgicx-ai"],
    primaryToolId: "madgicx-ai",
  },

  // STAGE 05
  {
    id: "ad-design",
    stageId: "stage-05",
    stageNumber: "05",
    title: "AD DESIGN",
    subtitle: "Creative Concept Studio",
    kind: "creative",
    position: { x: 3125, y: 185 },
    shortExplanation: "Translating buyer research into four distinct creative angles before production.",
    toolIds: ["ad-creative-studio"],
    primaryToolId: "ad-creative-studio",
  },
  {
    id: "angle-funny",
    stageId: "stage-05",
    stageNumber: "05.1",
    title: "Funny Angle",
    subtitle: "Humour Pattern Interrupt",
    kind: "creative",
    position: { x: 3425, y: -30 },
    shortExplanation: "Relatable humour & self-aware hooks engineered to beat scroll fatigue.",
    toolIds: ["ad-creative-studio"],
    primaryToolId: "ad-creative-studio",
  },
  {
    id: "angle-salary",
    stageId: "stage-05",
    stageNumber: "05.2",
    title: "Salary Angle",
    subtitle: "ROI & Outcome Hook",
    kind: "creative",
    position: { x: 3425, y: 115 },
    shortExplanation: "Concrete value, financial upside, or measurable growth proof messaging.",
    toolIds: ["ad-creative-studio"],
    primaryToolId: "ad-creative-studio",
  },
  {
    id: "angle-anime",
    stageId: "stage-05",
    stageNumber: "05.3",
    title: "Anime Angle",
    subtitle: "Kinetic Visual Style",
    kind: "creative",
    position: { x: 3425, y: 260 },
    shortExplanation: "Bold illustrated framing designed to capture younger high-attention cohorts.",
    toolIds: ["ad-creative-studio"],
    primaryToolId: "ad-creative-studio",
  },
  {
    id: "angle-monster",
    stageId: "stage-05",
    stageNumber: "05.4",
    title: "Cute Monster Angle",
    subtitle: "Mascot Recall Concept",
    kind: "creative",
    position: { x: 3425, y: 405 },
    shortExplanation: "Friendly mascot-driven storytelling that simplifies complex offers.",
    toolIds: ["ad-creative-studio"],
    primaryToolId: "ad-creative-studio",
  },
  {
    id: "marpipe-hunch",
    stageId: "stage-05",
    stageNumber: "05A",
    title: "Marpipe / Hunch",
    subtitle: "Creative Automation",
    kind: "creative",
    position: { x: 3735, y: 80 },
    shortExplanation: "Automated backgrounds, ad text & placement cuts (Reels vs Stories vs Feed).",
    toolIds: ["marpipe-hunch"],
    primaryToolId: "marpipe-hunch",
    highlights: ["Reels vs Stories", "Feed layouts", "Text variants"],
  },
  {
    id: "motion-adcreative",
    stageId: "stage-05",
    stageNumber: "05B",
    title: "Motion App / AdCreative.ai",
    subtitle: "Creative Analysis & Pre-Review",
    kind: "ai",
    position: { x: 3735, y: 295 },
    shortExplanation: "Creative performance analytics, predictive evaluation & pre-A/B testing review.",
    toolIds: ["motion-app", "adcreative-ai"],
    primaryToolId: "motion-app",
    highlights: ["Predictive score", "Thumbstop QA", "Pre-test check"],
  },

  // STAGE 06
  {
    id: "tracking-pixel",
    stageId: "stage-06",
    stageNumber: "06",
    title: "TEST OF META PIXEL AND ANALYSIS",
    subtitle: "Tracking & Conversion QA",
    kind: "testing",
    position: { x: 4065, y: 185 },
    shortExplanation: "Pixel checks, event firing, conversion measurement, landing page & GA4 audit.",
    toolIds: ["pixel-tracking"],
    primaryToolId: "pixel-tracking",
    highlights: ["Meta Pixel events", "Landing page QA", "GA4 parity"],
  },

  // STAGE 07
  {
    id: "campaign-deployment",
    stageId: "stage-07",
    stageNumber: "07",
    title: "CAMPAIGN DEPLOYMENT",
    subtitle: "Final Launch & Verification",
    kind: "deployment",
    position: { x: 4395, y: 185 },
    shortExplanation: "6-step launch QA checklist completed prior to publishing campaign live.",
    toolIds: ["campaign-deployment"],
    primaryToolId: "campaign-deployment",
    isChecklistTrigger: true,
  },
];

export const WORKFLOW_EDGES: WorkflowEdgeSpec[] = [
  // Stage 01 -> 02
  { id: "e-meta-bigspy", source: "meta-platform", target: "bigspy-research", variant: "primary" },
  { id: "e-bigspy-audience", source: "bigspy-research", target: "audience-insights", variant: "primary" },

  // Stage 02 Branches -> Geographic & Demographic
  { id: "e-aud-trends", source: "audience-insights", target: "branch-trends-gpt", label: "Branch A", variant: "branch" },
  { id: "e-aud-semrush", source: "audience-insights", target: "branch-semrush-similarweb", label: "Branch B", variant: "branch" },
  { id: "e-trends-geo", source: "branch-trends-gpt", target: "sub-geographic", variant: "branch" },
  { id: "e-trends-demo", source: "branch-trends-gpt", target: "sub-demographic", variant: "branch" },
  { id: "e-semrush-geo", source: "branch-semrush-similarweb", target: "sub-geographic", variant: "branch" },
  { id: "e-semrush-demo", source: "branch-semrush-similarweb", target: "sub-demographic", variant: "branch" },

  // Geographic & Demographic -> Stage 03 Campaign Design
  { id: "e-geo-campaign", source: "sub-geographic", target: "campaign-design", variant: "primary" },
  { id: "e-demo-campaign", source: "sub-demographic", target: "campaign-design", variant: "primary" },

  // Stage 03 Branch A & Branch B
  { id: "e-camp-budget", source: "campaign-design", target: "budget-design", label: "Branch A", variant: "branch" },
  { id: "e-budget-reveal", source: "budget-design", target: "revealbot-ai", variant: "branch" },
  { id: "e-reveal-smartly", source: "revealbot-ai", target: "smartly-io", variant: "branch" },
  { id: "e-smartly-adset", source: "smartly-io", target: "ad-set-design", variant: "primary" },

  { id: "e-camp-options", source: "campaign-design", target: "options-design", label: "Branch B", variant: "branch" },
  { id: "e-options-albert", source: "options-design", target: "albert-ai", variant: "branch" },
  { id: "e-albert-madgicx", source: "albert-ai", target: "madgicx-ai-s3", variant: "branch" },
  { id: "e-madgicx-adset", source: "madgicx-ai-s3", target: "ad-set-design", variant: "primary" },

  // Stage 04 supporting links + Stage 05 transition
  { id: "e-advplus-adset", source: "meta-advantage-plus", target: "ad-set-design", variant: "support" },
  { id: "e-madgicxs4-adset", source: "madgicx-ai-s4", target: "ad-set-design", variant: "support" },
  { id: "e-adset-addesign", source: "ad-set-design", target: "ad-design", variant: "primary" },

  // Stage 05: Ad Design -> 4 Creative Angles -> Creative Tools
  { id: "e-ad-funny", source: "ad-design", target: "angle-funny", variant: "branch" },
  { id: "e-ad-salary", source: "ad-design", target: "angle-salary", variant: "branch" },
  { id: "e-ad-anime", source: "ad-design", target: "angle-anime", variant: "branch" },
  { id: "e-ad-monster", source: "ad-design", target: "angle-monster", variant: "branch" },

  { id: "e-funny-marpipe", source: "angle-funny", target: "marpipe-hunch", variant: "branch" },
  { id: "e-salary-marpipe", source: "angle-salary", target: "marpipe-hunch", variant: "branch" },
  { id: "e-anime-motion", source: "angle-anime", target: "motion-adcreative", variant: "branch" },
  { id: "e-monster-motion", source: "angle-monster", target: "motion-adcreative", variant: "branch" },
  { id: "e-marpipe-motion", source: "marpipe-hunch", target: "motion-adcreative", variant: "support" },

  // Stage 05 -> Stage 06 -> Stage 07
  { id: "e-marpipe-track", source: "marpipe-hunch", target: "tracking-pixel", variant: "primary" },
  { id: "e-motion-track", source: "motion-adcreative", target: "tracking-pixel", variant: "primary" },
  { id: "e-track-deploy", source: "tracking-pixel", target: "campaign-deployment", variant: "primary" },
];

export const WORKFLOW_BENEFITS = [
  {
    title: "Research Before Spending",
    desc: "We investigate audiences and competitors before allocating campaign budgets.",
  },
  {
    title: "Strategy Before Execution",
    desc: "Campaign structure, audience selection and creative direction are planned systematically.",
  },
  {
    title: "Multiple Creative Angles",
    desc: "We explore different messaging concepts instead of relying on a single advertisement.",
  },
  {
    title: "Intelligent Testing",
    desc: "We use creative analysis and tracking to understand what deserves further testing.",
  },
  {
    title: "Continuous Optimisation",
    desc: "We review performance and improve campaign execution based on available data.",
  },
];
