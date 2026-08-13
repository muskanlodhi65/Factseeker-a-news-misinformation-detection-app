import { Badge } from "@/components/ui/badge";
import { Bot, Search, Shield, Bell, Activity, Zap } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ActivityLog {
  id: string;
  agent: "detection" | "verification" | "alert";
  action: string;
  timestamp: string;
  status: "active" | "completed";
}

const mockLogs: ActivityLog[] = [
  {
    id: "1",
    agent: "detection",
    action: "Analysed 47 posts from Twitter/X for misinformation patterns",
    timestamp: "2 min ago",
    status: "completed",
  },
  {
    id: "2",
    agent: "verification",
    action: "Cross-checking sources for flagged election content",
    timestamp: "3 min ago",
    status: "active",
  },
  {
    id: "3",
    agent: "alert",
    action: "Sent high-priority alert to 3 notification channels",
    timestamp: "5 min ago",
    status: "completed",
  },
  {
    id: "4",
    agent: "detection",
    action: "Processing multimodal (video) content via deepfake model",
    timestamp: "7 min ago",
    status: "completed",
  },
  {
    id: "5",
    agent: "verification",
    action: "RAG retrieval against trusted news sources completed",
    timestamp: "8 min ago",
    status: "completed",
  },
];

const agentConfig = {
  detection: {
    icon: Search,
    label: "Detection Agent",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  verification: {
    icon: Shield,
    label: "Verification Agent",
    color: "text-success",
    bg: "bg-success/10",
  },
  alert: {
    icon: Bell,
    label: "Alert Agent",
    color: "text-warning",
    bg: "bg-warning/10",
  },
};

export const AgentActivityPanel = () => {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-primary/10">
            <Bot className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Agent Activity</h2>
            <p className="text-xs text-muted-foreground">Real-time pipeline log</p>
          </div>
        </div>
        <Badge className="bg-success/10 text-success border-success/25 text-xs gap-1">
          <Activity className="h-3 w-3" /> Live
        </Badge>
      </div>

      {/* Agent status cards */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {Object.entries(agentConfig).map(([key, config]) => (
          <div
            key={key}
            className={`p-3 rounded-xl border border-border ${config.bg}/50 flex items-center gap-2`}
          >
            <div className={`p-1.5 rounded-lg ${config.bg}`}>
              <config.icon className={`h-4 w-4 ${config.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground truncate">{config.label}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <div className="h-1.5 w-1.5 bg-success rounded-full" />
                <span className="text-xs text-muted-foreground">Active</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Activity log */}
      <div className="mb-2 flex items-center gap-2">
        <Zap className="h-3.5 w-3.5 text-muted-foreground" />
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Recent Actions</p>
      </div>
      <ScrollArea className="h-[240px]">
        <div className="space-y-2 pr-2">
          {mockLogs.map((log) => {
            const config = agentConfig[log.agent];
            const AgentIcon = config.icon;

            return (
              <div
                key={log.id}
                className="flex items-start gap-3 p-3 rounded-xl border border-border/60 bg-muted/30 hover:bg-muted/60 transition-colors"
              >
                <div className={`p-1.5 rounded-lg ${config.bg} flex-shrink-0 mt-0.5`}>
                  <AgentIcon className={`h-3.5 w-3.5 ${config.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground leading-snug">{log.action}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {config.label} &nbsp;·&nbsp; {log.timestamp}
                  </p>
                </div>
                {log.status === "active" ? (
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                    <span className="text-xs text-primary font-medium">Running</span>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground flex-shrink-0">✓</span>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
