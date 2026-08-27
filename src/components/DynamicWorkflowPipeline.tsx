import React, { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Radio,
  Search,
  Database,
  ShieldCheck,
  Bell,
  Play,
  Pause,
  RotateCcw,
  Activity,
  Box,
  Globe,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronRight,
  Terminal,
  Eye,
  Maximize2,
  Sparkle,
  Send,
  Video,
  Volume2,
  VolumeX,
  Maximize,
  Flame,
  Zap,
} from "lucide-react";

export interface WorkflowNode {
  id: string;
  stepIndex: number;
  name: string;
  shortName: string;
  icon: React.ElementType;
  color: string;
  borderColor: string;
  bgColor: string;
  glowColor: string;
  description: string;
  techStack: string;
  endpoint: string;
  avgLatency: string;
  reliability: string;
  activeTask: string;
  logs: string[];
}

export const WORKFLOW_NODES: WorkflowNode[] = [
  {
    id: "ingestion",
    stepIndex: 0,
    name: "Ingestion & Stream Listener",
    shortName: "Ingestion",
    icon: Radio,
    color: "text-cyan-400",
    borderColor: "border-cyan-500/50",
    bgColor: "bg-cyan-500/10",
    glowColor: "rgba(6, 182, 212, 0.6)",
    description: "Ingests social media posts, RSS feeds, WhatsApp messages, and direct user claim submissions.",
    techStack: "Python FastAPI, Async Webhooks, BeautifulSoup4",
    endpoint: "/api/scan",
    avgLatency: "45ms",
    reliability: "99.9%",
    activeTask: "Normalizing incoming claim strings & extracting metadata",
    logs: [
      "[08:12:01] Received payload from React UI submission",
      "[08:12:01] Tokenizing input claim string (length: 124 chars)",
      "[08:12:02] Stream parser validated content format (Type: Text)",
    ],
  },
  {
    id: "detection",
    stepIndex: 1,
    name: "NLP Misinformation Detector",
    shortName: "Detection",
    icon: Search,
    color: "text-blue-400",
    borderColor: "border-blue-500/50",
    bgColor: "bg-blue-500/10",
    glowColor: "rgba(59, 130, 246, 0.6)",
    description: "Runs primary HuggingFace Transformer inference with local BERT tiny fallback & heuristic safety net.",
    techStack: "Elron/bert-base-uncased-fake-news-detector + Local Heuristics",
    endpoint: "HuggingFace API / Transformers",
    avgLatency: "320ms",
    reliability: "94.8%",
    activeTask: "Computing binary classification logits & suspicious phrase matches",
    logs: [
      "[08:12:02] Querying HuggingFace Inference API model...",
      "[08:12:02] HF API returned LABEL_0 (Fake probability: 0.89)",
      "[08:12:03] Heuristic safety score evaluated at 0.72 for medical keywords",
    ],
  },
  {
    id: "retriever",
    stepIndex: 2,
    name: "RAG Context & News Retriever",
    shortName: "RAG Retriever",
    icon: Database,
    color: "text-purple-400",
    borderColor: "border-purple-500/50",
    bgColor: "bg-purple-500/10",
    glowColor: "rgba(168, 85, 247, 0.6)",
    description: "Fetches live ground-truth news context via Google News RSS & FAISS vector search indexing.",
    techStack: "Google News RSS Parser, Feedparser, SentenceTransformers, FAISS",
    endpoint: "RSS Feed & Vector Store",
    avgLatency: "650ms",
    reliability: "97.2%",
    activeTask: "Querying trusted news outlets for corroborating reports",
    logs: [
      "[08:12:03] Querying Google News RSS index for key terms...",
      "[08:12:04] Retrieved 5 relevant news articles from verified publishers",
      "[08:12:04] Similarity matrix computed: 0.91 cross-reference match",
    ],
  },
  {
    id: "verifier",
    stepIndex: 3,
    name: "LLM Verification & Scoring",
    shortName: "LLM Verifier",
    icon: ShieldCheck,
    color: "text-amber-400",
    borderColor: "border-amber-500/50",
    bgColor: "bg-amber-500/10",
    glowColor: "rgba(245, 158, 11, 0.6)",
    description: "Synthesizes RAG context and model outputs to determine final truth verdict & detailed explanation.",
    techStack: "Google Gemini AI / Rule-based LLM Pipeline",
    endpoint: "Google Gemini 1.5 Flash API",
    avgLatency: "890ms",
    reliability: "96.5%",
    activeTask: "Generating evidence-backed explanation & verdict summary",
    logs: [
      "[08:12:04] Synthesizing detection logits with RAG news context...",
      "[08:12:05] Verdict generated: FALSE / HIGH MISINFORMATION RISK",
      "[08:12:05] Confidence score calculated: 89.4%",
    ],
  },
  {
    id: "alerting",
    stepIndex: 4,
    name: "Multi-Channel Alert Dispatcher",
    shortName: "Alert Agent",
    icon: Bell,
    color: "text-emerald-400",
    borderColor: "border-emerald-500/50",
    bgColor: "bg-emerald-500/10",
    glowColor: "rgba(16, 185, 129, 0.6)",
    description: "Broadcasts high-risk alerts to Dashboard Live Feed, Telegram Bot, and external webhook listeners.",
    techStack: "Python Telegram Bot API, Webhooks, JSON Persistence",
    endpoint: "/api/alerts + Telegram Bot",
    avgLatency: "110ms",
    reliability: "99.5%",
    activeTask: "Publishing alert object to DB & dispatching telegram message",
    logs: [
      "[08:12:05] Persisting alert record to alerts_db.json",
      "[08:12:06] Telegram notification dispatched to analyst channel",
      "[08:12:06] Live Feed refreshed with new flagged item",
    ],
  },
];

interface DynamicWorkflowPipelineProps {
  currentStep?: number;
  isScanning?: boolean;
  onSimulateClick?: () => void;
}

export const DynamicWorkflowPipeline: React.FC<DynamicWorkflowPipelineProps> = ({
  currentStep = -1,
  isScanning = false,
}) => {
  const [activeStep, setActiveStep] = useState<number>(currentStep);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simSpeed, setSimSpeed] = useState<number>(1200);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);

  // Dedicated Video Player States
  const [isPlayingVideo, setIsPlayingVideo] = useState<boolean>(true);
  const [isMutedVideo, setIsMutedVideo] = useState<boolean>(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Dynamic Custom Claim Routing Sandbox
  const [customClaim, setCustomClaim] = useState<string>("");
  const [activeClaimText, setActiveClaimText] = useState<string>("Drinking bleach cures COVID-19");
  const [dynamicLogs, setDynamicLogs] = useState<Record<string, string[]>>({});

  // 3D View Mode State: 'isometric' | 'cyber3d' | 'flat'
  const [viewMode, setViewMode] = useState<"isometric" | "cyber3d" | "flat">("isometric");

  useEffect(() => {
    if (isScanning && currentStep >= 0) {
      setActiveStep(currentStep);
    }
  }, [currentStep, isScanning]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isSimulating) {
      timer = setInterval(() => {
        setActiveStep((prev) => {
          const nextStep = prev + 1;
          if (nextStep >= WORKFLOW_NODES.length) {
            setIsSimulating(false);
            return WORKFLOW_NODES.length - 1;
          }

          const timestamp = new Date().toLocaleTimeString();
          const node = WORKFLOW_NODES[nextStep];
          setDynamicLogs((prevLogs) => ({
            ...prevLogs,
            [node.id]: [
              `[${timestamp}] Processing payload: "${activeClaimText.slice(0, 40)}..."`,
              `[${timestamp}] Executing ${node.name} (${node.techStack})`,
              `[${timestamp}] ${node.activeTask}`,
            ],
          }));

          return nextStep;
        });
      }, simSpeed);
    }
    return () => clearInterval(timer);
  }, [isSimulating, simSpeed, activeClaimText]);

  const handleStartSimulation = (overrideClaim?: string) => {
    const textToRun = overrideClaim || customClaim || "Drinking bleach cures COVID-19";
    setActiveClaimText(textToRun);
    setActiveStep(0);
    setIsSimulating(true);

    const timestamp = new Date().toLocaleTimeString();
    setDynamicLogs({
      ingestion: [
        `[${timestamp}] Ingested claim payload: "${textToRun}"`,
        `[${timestamp}] Tokenized input text into vector tensor`,
      ],
    });
  };

  const handleResetSimulation = () => {
    setIsSimulating(false);
    setActiveStep(-1);
    setDynamicLogs({});
  };

  const togglePlayVideo = () => {
    if (videoRef.current) {
      if (isPlayingVideo) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlayingVideo(!isPlayingVideo);
    }
  };

  const toggleMuteVideo = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMutedVideo;
      setIsMutedVideo(!isMutedVideo);
    }
  };

  const handleFullscreenVideo = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const getCanvas3DTransform = () => {
    if (viewMode === "isometric") {
      return "perspective(1200px) rotateX(14deg) rotateY(-6deg) rotateZ(1deg)";
    }
    if (viewMode === "cyber3d") {
      return "perspective(1000px) rotateX(22deg) rotateY(0deg) scale(0.96)";
    }
    return "none";
  };

  return (
    <div className="space-y-6">

      {/* ── 1. COMPACT FULL-WIDTH DEDICATED VIDEO BOX (SHORTENED HEIGHT) ── */}
      <Card className="relative overflow-hidden border-2 border-cyan-400/80 bg-black p-0 shadow-[0_0_40px_rgba(6,182,212,0.4)] rounded-3xl group">
        <div className="relative w-full overflow-hidden rounded-3xl">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted={isMutedVideo}
            playsInline
            className="w-full h-[220px] sm:h-[260px] md:h-[280px] object-cover filter contrast-110 saturate-110"
          >
            <source src="/bg-video.mp4" type="video/mp4" />
          </video>

          {/* Top Video Badge */}
          <div className="absolute top-3 left-3 z-20">
            <Badge className="bg-cyan-500/90 text-white font-orbitron text-[11px] uppercase font-bold tracking-wider px-3 py-1 backdrop-blur-md shadow-lg border border-cyan-300/60 flex items-center gap-1.5">
              <Video className="h-3.5 w-3.5 animate-pulse text-yellow-300" />
              Agent Workflow Demo Video
            </Badge>
          </div>

          {/* Bottom Sleek Video Controls Bar */}
          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex items-center justify-between z-20">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="hero"
                onClick={togglePlayVideo}
                className="h-8 px-3.5 text-xs font-orbitron font-bold gap-1.5 rounded-xl shadow-lg"
              >
                {isPlayingVideo ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                {isPlayingVideo ? "Pause" : "Play Video"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={toggleMuteVideo}
                className="h-8 px-2.5 text-xs rounded-xl border-cyan-400/60 text-cyan-300 hover:bg-cyan-500/20 font-orbitron"
              >
                {isMutedVideo ? (
                  <span className="flex items-center gap-1"><VolumeX className="h-3.5 w-3.5" /> Unmute</span>
                ) : (
                  <span className="flex items-center gap-1"><Volume2 className="h-3.5 w-3.5 text-cyan-300" /> Mute</span>
                )}
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-cyan-500/20 text-cyan-300 border-cyan-400/80 text-[10px] font-orbitron">
                1080p HD Stream
              </Badge>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleFullscreenVideo}
                className="h-8 w-8 p-0 text-white hover:bg-white/20 rounded-xl"
                title="Fullscreen"
              >
                <Maximize className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* ── 2. 3D INTERACTIVE SPATIAL WORKFLOW PIPELINE CANVAS (CLEAN BACKGROUND) ── */}
      <Card className="relative overflow-hidden border-2 border-primary/30 bg-card p-6 shadow-2xl rounded-3xl backdrop-blur-2xl">
        {/* Header Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4 border-b border-border/60 pb-5 relative z-20">
          <div className="flex items-center gap-3">
            <div className="relative p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/40 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
              <Box className="h-6 w-6 text-cyan-400 animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-orbitron font-extrabold tracking-wide text-foreground">
                  3D Multi-Agent Spatial Pipeline Nodes
                </h2>
                <Badge variant="outline" className="bg-cyan-500/15 text-cyan-400 border-cyan-500/40 text-xs font-orbitron font-semibold">
                  Interactive Node Tracing
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Clean spatial view of active agent nodes & telemetry execution
              </p>
            </div>
          </div>

          {/* 3D View Mode Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center rounded-xl border border-primary/30 bg-card/90 p-1 text-xs shadow-md">
              <button
                onClick={() => setViewMode("isometric")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all font-orbitron font-medium ${
                  viewMode === "isometric"
                    ? "bg-primary text-primary-foreground font-bold shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Box className="h-3.5 w-3.5" /> 3D Isometric
              </button>
              <button
                onClick={() => setViewMode("cyber3d")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all font-orbitron font-medium ${
                  viewMode === "cyber3d"
                    ? "bg-primary text-primary-foreground font-bold shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Maximize2 className="h-3.5 w-3.5" /> Cyber Depth
              </button>
              <button
                onClick={() => setViewMode("flat")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all font-orbitron font-medium ${
                  viewMode === "flat"
                    ? "bg-primary text-primary-foreground font-bold shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Eye className="h-3.5 w-3.5" /> 2D View
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Claim Input Sandbox Bar */}
        <div className="mb-6 p-4 rounded-2xl bg-muted/30 border border-primary/30 backdrop-blur-xl shadow-lg relative z-20 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-orbitron font-bold text-cyan-400 flex items-center gap-1.5 uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              Interactive Claim Routing Sandbox
            </span>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Speed:</span>
              <button
                onClick={() => setSimSpeed(1500)}
                className={`px-2 py-0.5 rounded ${simSpeed === 1500 ? "bg-primary text-white font-bold" : "text-muted-foreground"}`}
              >
                0.75x
              </button>
              <button
                onClick={() => setSimSpeed(900)}
                className={`px-2 py-0.5 rounded ${simSpeed === 900 ? "bg-primary text-white font-bold" : "text-muted-foreground"}`}
              >
                1x
              </button>
              <button
                onClick={() => setSimSpeed(400)}
                className={`px-2 py-0.5 rounded ${simSpeed === 400 ? "bg-primary text-white font-bold" : "text-muted-foreground"}`}
              >
                2x
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Type custom claim to route through 3D workflow nodes…"
              value={customClaim}
              onChange={(e) => setCustomClaim(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleStartSimulation()}
              className="flex-1 bg-background/80 border-border rounded-xl text-xs h-10"
            />
            <Button
              size="sm"
              onClick={() => handleStartSimulation()}
              disabled={isSimulating}
              className="gap-1.5 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white rounded-xl font-orbitron text-xs h-10 px-5 shadow-lg"
            >
              {isSimulating ? (
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              {isSimulating ? "Routing Flow…" : "Route Claim"}
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={handleResetSimulation}
              className="text-xs text-muted-foreground hover:text-foreground rounded-xl h-10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Preset Claim Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
            <span className="text-muted-foreground font-medium">Presets:</span>
            {[
              "5G towers cause viruses",
              "Drinking bleach cures diseases",
              "WHO verified vaccine safety",
            ].map((preset) => (
              <button
                key={preset}
                onClick={() => handleStartSimulation(preset)}
                disabled={isSimulating}
                className="px-2.5 py-1 rounded-full border border-border bg-muted/30 hover:border-primary/40 hover:text-primary transition-all text-muted-foreground truncate"
              >
                "{preset}"
              </button>
            ))}
          </div>
        </div>

        {/* 3D Canvas Perspective Viewport Container (Clean Background) */}
        <div className="relative py-10 px-2 min-h-[300px] flex items-center justify-center overflow-visible">
          
          {/* 3D Transforming Grid Container */}
          <div
            className="w-full relative transition-all duration-700 ease-out"
            style={{
              transform: getCanvas3DTransform(),
              transformStyle: "preserve-3d",
            }}
          >
            {/* 3D Volumetric Pipe Beam Line (Desktop) */}
            <div className="hidden lg:block absolute top-[105px] left-[8%] right-[8%] h-3 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-emerald-500/20 rounded-full z-0 border border-primary/20 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 transition-all duration-700 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.9)] relative"
                style={{
                  width:
                    activeStep < 0
                      ? "0%"
                      : `${(activeStep / (WORKFLOW_NODES.length - 1)) * 100}%`,
                }}
              >
                {activeStep >= 0 && (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-cyan-300 blur-sm animate-ping" />
                )}
              </div>
            </div>

            {/* 3D Nodes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 relative z-10">
              {WORKFLOW_NODES.map((node, index) => {
                const NodeIcon = node.icon;
                const isActive = activeStep === index;
                const isCompleted = activeStep > index;
                const isPending = activeStep < index;

                return (
                  <div key={node.id} className="relative group [perspective:1000px]">
                    {/* 3D Node Card */}
                    <div
                      onClick={() => setSelectedNode(node)}
                      style={{
                        transformStyle: "preserve-3d",
                        transform: isActive
                          ? "translateZ(35px) scale(1.05) rotateY(-4deg)"
                          : "translateZ(10px)",
                      }}
                      className={`cursor-pointer rounded-3xl p-5 transition-all duration-500 border flex flex-col justify-between h-full backdrop-blur-xl ${
                        isActive
                          ? `${node.bgColor} ${node.borderColor} shadow-[0_20px_50px_${node.glowColor}] ring-2 ring-primary/60`
                          : isCompleted
                          ? "bg-card border-emerald-500/50 hover:border-emerald-400/80 shadow-[0_10px_30px_rgba(16,185,129,0.2)]"
                          : "bg-card border-border/70 opacity-90 hover:opacity-100 hover:border-primary/40 hover:shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
                      }`}
                    >
                      {/* Step Badge */}
                      <div
                        style={{ transform: "translateZ(25px)" }}
                        className="flex items-center justify-between mb-4 transition-transform"
                      >
                        <span
                          className={`text-[10px] uppercase font-orbitron font-extrabold tracking-wider px-2.5 py-1 rounded-full border ${
                            isActive
                              ? "bg-primary/25 text-primary border-primary/50 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                              : isCompleted
                              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                              : "bg-muted border-border text-muted-foreground"
                          }`}
                        >
                          Step 0{index + 1}
                        </span>

                        {isActive && (
                          <span className="flex h-3 w-3 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400"></span>
                          </span>
                        )}

                        {isCompleted && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        )}

                        {isPending && (
                          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
                        )}
                      </div>

                      {/* Icon Box & Title */}
                      <div
                        style={{ transform: "translateZ(35px)" }}
                        className="flex items-start gap-3 my-2 transition-transform"
                      >
                        <div
                          className={`p-3.5 rounded-2xl border ${node.bgColor} ${node.borderColor} ${node.color} flex-shrink-0 group-hover:scale-110 shadow-lg transition-transform duration-300`}
                        >
                          <NodeIcon className="h-6 w-6" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-orbitron font-bold text-foreground leading-tight truncate">
                            {node.shortName}
                          </h3>
                          <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5 font-sans">
                            {node.name}
                          </p>
                        </div>
                      </div>

                      {/* Log Snippet */}
                      {isActive && dynamicLogs[node.id] && (
                        <div
                          style={{ transform: "translateZ(30px)" }}
                          className="my-2 p-2 rounded-xl bg-background border border-primary/40 text-[10px] font-mono text-cyan-300 animate-pulse truncate"
                        >
                          ⚡ {dynamicLogs[node.id][0]}
                        </div>
                      )}

                      {/* Telemetry Footer */}
                      <div
                        style={{ transform: "translateZ(15px)" }}
                        className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-[11px]"
                      >
                        <div className="flex items-center gap-1 text-muted-foreground font-mono">
                          <Clock className="h-3 w-3 text-primary" />
                          <span>{node.avgLatency}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedNode(node);
                          }}
                          className="text-xs text-primary hover:underline font-orbitron font-semibold flex items-center gap-0.5"
                        >
                          Inspect <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {/* Flow Arrow */}
                    {index < WORKFLOW_NODES.length - 1 && (
                      <div className="hidden lg:block absolute -right-4 top-1/2 -translate-y-1/2 z-30 pointer-events-none">
                        <div
                          className={`p-1.5 rounded-full border shadow-xl transition-all duration-300 ${
                            activeStep > index
                              ? "bg-emerald-500/30 border-emerald-400 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                              : activeStep === index
                              ? "bg-primary/30 border-primary text-primary animate-pulse shadow-[0_0_15px_rgba(6,182,212,0.6)]"
                              : "bg-muted border-border text-muted-foreground/40"
                          }`}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Stage Status Banner */}
        <div className="mt-6 p-4 rounded-2xl border border-primary/30 bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg relative z-20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/30">
              <Activity className="h-4 w-4 text-cyan-400 animate-pulse" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground font-mono uppercase tracking-wider">
                Active Routing Payload: "{activeClaimText}"
              </p>
              <p className="text-sm font-orbitron font-semibold text-foreground">
                {activeStep >= 0 && activeStep < WORKFLOW_NODES.length
                  ? `[Step 0${activeStep + 1}] Active Node: ${
                      WORKFLOW_NODES[activeStep].name
                    }`
                  : isScanning
                  ? "Processing scan request..."
                  : "Idle — Type a claim in the sandbox to run dynamic routing"}
              </p>
            </div>
          </div>

          {activeStep >= 0 && activeStep < WORKFLOW_NODES.length && (
            <Badge
              variant="outline"
              className="self-start sm:self-auto bg-primary/15 border-primary/40 text-cyan-400 text-xs font-orbitron py-1 px-3 shadow-md animate-pulse"
            >
              <Sparkle className="h-3 w-3 mr-1 text-cyan-400" />
              {WORKFLOW_NODES[activeStep].activeTask}
            </Badge>
          )}
        </div>
      </Card>

      {/* 3D Telemetry Inspector Modal */}
      <Dialog
        open={!!selectedNode}
        onOpenChange={(open) => !open && setSelectedNode(null)}
      >
        {selectedNode && (
          <DialogContent className="max-w-xl bg-card border-2 border-primary/40 text-foreground rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
            <DialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <div
                  className={`p-3.5 rounded-2xl border ${selectedNode.bgColor} ${selectedNode.borderColor} ${selectedNode.color} shadow-lg`}
                >
                  <selectedNode.icon className="h-6 w-6" />
                </div>
                <div>
                  <DialogTitle className="text-xl font-orbitron font-bold tracking-wide">
                    {selectedNode.name}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5 font-mono">
                    Agent Node ID: {selectedNode.id} &nbsp;|&nbsp; Step 0{selectedNode.stepIndex + 1}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4 my-2">
              <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 text-xs leading-relaxed text-foreground">
                {selectedNode.description}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-background border border-border">
                  <span className="text-[10px] text-muted-foreground font-mono uppercase">
                    Tech Stack
                  </span>
                  <p className="text-xs font-semibold text-foreground mt-1 truncate">
                    {selectedNode.techStack}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-background border border-border">
                  <span className="text-[10px] text-muted-foreground font-mono uppercase">
                    Avg Latency
                  </span>
                  <p className="text-xs font-orbitron font-bold text-cyan-400 mt-1">
                    {selectedNode.avgLatency}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-background border border-border">
                  <span className="text-[10px] text-muted-foreground font-mono uppercase">
                    Reliability Score
                  </span>
                  <p className="text-xs font-orbitron font-bold text-emerald-400 mt-1">
                    {selectedNode.reliability}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/30 border border-border/60 text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Globe className="h-4 w-4 text-cyan-400" />
                  <span>Target API Endpoint:</span>
                </div>
                <code className="bg-background px-2.5 py-1 rounded-lg text-cyan-400 font-mono text-[11px] border border-cyan-500/30">
                  {selectedNode.endpoint}
                </code>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Terminal className="h-4 w-4 text-cyan-400" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider font-mono">
                    Node Live Telemetry & Log Stream
                  </h4>
                </div>
                <div className="bg-background border border-border rounded-2xl p-3.5 space-y-1.5 font-mono text-[11px] max-h-36 overflow-y-auto shadow-inner">
                  {(dynamicLogs[selectedNode.id] || selectedNode.logs).map((log, idx) => (
                    <div key={idx} className="text-muted-foreground">
                      <span className="text-cyan-400 font-bold">› </span>
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
};
