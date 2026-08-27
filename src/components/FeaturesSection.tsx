import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Eye, 
  Shield, 
  Zap, 
  MessageSquare, 
  TrendingUp,
  Database,
  Users,
  Sparkles
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Multi-Agent Architecture",
    description: "Specialized AI agents working autonomously to detect, verify, and alert about misinformation in real-time.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/30",
    badge: "Core AI Swarm"
  },
  {
    icon: Eye,
    title: "Multimodal Analysis",
    description: "Analyzes text, images, videos, and audio across social media, news outlets, and messaging platforms.",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    badge: "Vision + NLP"
  },
  {
    icon: Shield,
    title: "RAG Verification",
    description: "Retrieves verified context from trusted news outlets, WHO databases, and Google News RSS feeds.",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
    badge: "Google News RSS"
  },
  {
    icon: Zap,
    title: "Real-Time Alerts",
    description: "Instant notifications dispatched via WhatsApp, Telegram bot, and web command dashboards.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    badge: "Telegram Bot"
  },
  {
    icon: MessageSquare,
    title: "Explainable AI",
    description: "Transparent reasoning showing why content was flagged, sources referenced, and confidence scores.",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    badge: "GenAI Reasoning"
  },
  {
    icon: TrendingUp,
    title: "Predictive Analysis",
    description: "Anticipates potential misinformation trends before they go viral using social network analysis.",
    color: "text-pink-400",
    bg: "bg-pink-500/10",
    border: "border-pink-500/30",
    badge: "Trend Prediction"
  },
  {
    icon: Database,
    title: "Impact Scoring",
    description: "Prioritizes high-risk misinformation based on virality potential, source credibility, and severity.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/30",
    badge: "Risk Matrix"
  },
  {
    icon: Users,
    title: "Community Telemetry",
    description: "Analysts provide feedback, report new misinformation sources, and fine-tune classifier models.",
    color: "text-teal-400",
    bg: "bg-teal-500/10",
    border: "border-teal-500/30",
    badge: "Human-in-Loop"
  }
];

export const FeaturesSection = () => {
  return (
    <section className="py-24 px-4 bg-background relative overflow-hidden">
      {/* Background glow blur */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50rem] h-[30rem] bg-primary/5 rounded-full blur-3xl" />

      <div className="container mx-auto max-w-7xl relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-semibold uppercase tracking-wider font-orbitron">
            <Sparkles className="h-3.5 w-3.5" /> Capabilities
          </div>
          <h2 className="text-4xl md:text-5xl font-orbitron font-bold text-foreground tracking-tight">
            Engineered for Truth at Scale
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Combining multi-agent autonomy, transformers, vector retrieval, and instant alerts to protect digital platforms.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={index}
                className={`p-6 bg-card/80 backdrop-blur-md border ${feature.border} hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group rounded-2xl flex flex-col justify-between`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-xl ${feature.bg} border ${feature.border} flex items-center justify-center ${feature.color} group-hover:scale-110 transition-transform duration-200`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge variant="outline" className="text-[10px] bg-background/60">
                      {feature.badge}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="text-lg font-orbitron font-semibold text-foreground mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
