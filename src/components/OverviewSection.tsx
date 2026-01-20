import { Card } from "@/components/ui/card";
import { CheckCircle2, Database, Globe, ShieldCheck, Sparkles } from "lucide-react";

const steps = [
  {
    icon: Database,
    title: "Multimodal Ingestion",
    description: "Collects text, images, video, and audio from social media, news, and messaging platforms.",
  },
  {
    icon: ShieldCheck,
    title: "Autonomous Verification",
    description: "Specialized agents verify content using RAG, trusted sources, and LLM reasoning.",
  },
  {
    icon: Sparkles,
    title: "Impact Prioritization",
    description: "Calculates risk scores and prioritizes high-impact misinformation instantly.",
  },
  {
    icon: Globe,
    title: "Actionable Alerts",
    description: "Delivers clear, multilingual public alerts via web, Telegram, and WhatsApp.",
  },
];

const OverviewSection = () => {
  return (
    <section className="py-24 px-4 bg-muted/50">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-16 px-4">
          <p className="text-sm uppercase tracking-[0.3em] text-primary font-semibold">FactSeeker Core</p>
          <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">A streamlined, trust-first workflow</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            FactSeeker combines autonomous agents, multimodal analysis, RAG verification, and explainable alerts to protect communities from false information.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card key={index} className="p-8 bg-background/90 border border-border shadow-sm hover:shadow-lg transition-all duration-300">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-6">
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default OverviewSection;
