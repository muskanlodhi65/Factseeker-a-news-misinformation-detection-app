import { useMemo, useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { FeedItem, FeedItemData } from "@/components/FeedItem";
import { AgentActivityPanel } from "@/components/AgentActivityPanel";
import { TrendChart } from "@/components/TrendChart";
import { ContentTypeChart } from "@/components/ContentTypeChart";
import { DynamicWorkflowPipeline } from "@/components/DynamicWorkflowPipeline";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Search,
  ShieldCheck,
  Clock,
  Sparkles,
  RefreshCw,
  Activity,
  BarChart3,
  Filter,
  Bot,
  Wifi,
  WifiOff,
  Send,
  Lightbulb,
  ExternalLink,
  Trash2,
} from "lucide-react";

const mockFeedData: FeedItemData[] = [
  {
    id: "1",
    platform: "WhatsApp",
    content: "Viral post claiming that drinking tea cures cancer 100% guaranteed in just three hours.",
    author: "@health_bot",
    timestamp: "10 min ago",
    status: "flagged",
    confidence: 88,
    contentType: "text",
  },
  {
    id: "2",
    platform: "Twitter/X",
    content: "Conspiracy claims asserting the moon landing was staged and the Earth is flat.",
    author: "@conspiracy_watch",
    timestamp: "1 hour ago",
    status: "flagged",
    confidence: 85,
    contentType: "text",
  },
];

const exampleClaims = [
  "The moon landing was faked by NASA",
  "Drinking bleach cures COVID-19",
  "5G towers cause cancer",
  "Climate change is a hoax",
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const Dashboard = () => {
  const [statusFilter, setStatusFilter] = useState<"all" | "flagged" | "verified" | "under_review">("all");
  const [contentFilter, setContentFilter] = useState<"all" | "text" | "image" | "video">("all");
  const [search, setSearch] = useState("");
  const [feedItems, setFeedItems] = useState<FeedItemData[]>([]);
  const [rawAlerts, setRawAlerts] = useState<any[]>([]);
  const [isApiConnected, setIsApiConnected] = useState(false);
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [selectedAlert, setSelectedAlert] = useState<any | null>(null);

  // Scan input fields
  const [claimInput, setClaimInput] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState("");
  const [scanResult, setScanResult] = useState<any>(null);
  const [scanStep, setScanStep] = useState(0);

  const [stats, setStats] = useState({
    totalScanned: 50,
    flagged: 2,
    highPriority: 1,
    mediumPriority: 1,
    newAlerts: 2,
    resolved: 0,
    avgConfidence: 87,
  });

  const fetchDashboardData = async () => {
    try {
      const statsRes = await fetch("http://localhost:8000/api/stats");
      if (statsRes.ok) {
        const activeStats = await statsRes.json();
        setStats(activeStats);
      }

      const alertsRes = await fetch("http://localhost:8000/api/alerts");
      if (alertsRes.ok) {
        const alertsData = await alertsRes.json();
        setRawAlerts(alertsData);
        const mappedAlerts: FeedItemData[] = alertsData.map((alert: any) => ({
          id: alert.id,
          platform: alert.platform || "Web UI",
          content: alert.description || alert.title,
          author: "@ai_agent",
          timestamp: alert.timestamp || "Just now",
          status: alert.status === "resolved" ? "verified" : alert.status === "acknowledged" ? "under_review" : "flagged",
          confidence: alert.confidence || 85,
          contentType: "text",
        }));
        setFeedItems(mappedAlerts);
        setIsApiConnected(true);
      }
    } catch {
      setFeedItems(mockFeedData);
      setIsApiConnected(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 4000);
    return () => clearInterval(interval);
  }, [reloadTrigger]);

  const scanSteps = [
    "🤖 Ingesting claim content...",
    "🔍 Running NLP classifier...",
    "📚 Querying Google News RSS...",
    "🧠 Running LLM Verifier...",
    "🚨 Finalising verdict...",
  ];

  const handleVerifyClaim = async (claim?: string) => {
    const text = claim || claimInput;
    if (!text.trim()) {
      toast.error("Please enter a claim to verify.");
      return;
    }
    if (claim) setClaimInput(claim);
    setScanning(true);
    setScanResult(null);
    setScanStep(0);
    setScanStatus(scanSteps[0]);

    let step = 0;
    const interval = setInterval(() => {
      step = Math.min(step + 1, scanSteps.length - 1);
      setScanStep(step);
      setScanStatus(scanSteps[step]);
    }, 900);

    try {
      const response = await fetch("http://localhost:8000/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text, platform: "React UI Submission" }),
      });

      clearInterval(interval);
      setScanStep(scanSteps.length - 1);

      if (response.ok) {
        const data = await response.json();
        setScanResult(data);
        setClaimInput("");
        if (data.totalScanned) {
          setStats((prev) => ({ ...prev, totalScanned: data.totalScanned }));
        } else {
          setStats((prev) => ({ ...prev, totalScanned: prev.totalScanned + 1 }));
        }
        setReloadTrigger((prev) => prev + 1);
        fetchDashboardData();

        if (data.flagged) {
          toast.warning("Claim flagged as potential misinformation!", {
            description: `Verdict: ${data.verdict || "FALSE"} (${data.confidence}% confidence)`,
          });
        } else {
          toast.success("Claim verified as safe!", {
            description: `Verdict: Likely True (${data.confidence}% confidence)`,
          });
        }
      } else {
        throw new Error("Non-OK response");
      }
    } catch (err) {
      clearInterval(interval);
      toast.error("Failed to connect to backend server on http://localhost:8000");
    } finally {
      setScanning(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: "acknowledged" | "resolved") => {
    try {
      const res = await fetch(`http://localhost:8000/api/alerts/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Alert status updated to ${newStatus}`);
        setReloadTrigger((prev) => prev + 1);
        if (selectedAlert?.id === id) {
          setSelectedAlert({ ...selectedAlert, status: newStatus });
        }
      }
    } catch (err) {
      toast.error("Could not update status");
    }
  };

  const handleDeleteAlert = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/alerts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Alert removed");
        setSelectedAlert(null);
        setReloadTrigger((prev) => prev + 1);
      }
    } catch (err) {
      toast.error("Could not delete alert");
    }
  };

  const filteredFeed = useMemo(() => {
    return feedItems.filter((item) => {
      const statusMatch = statusFilter === "all" || item.status === statusFilter;
      const typeMatch = contentFilter === "all" || item.contentType === contentFilter;
      const searchMatch =
        item.content.toLowerCase().includes(search.toLowerCase()) ||
        item.platform.toLowerCase().includes(search.toLowerCase()) ||
        item.author.toLowerCase().includes(search.toLowerCase());
      return statusMatch && typeMatch && searchMatch;
    });
  }, [feedItems, statusFilter, contentFilter, search]);

  const statCards = [
    {
      label: "Claims Scanned",
      value: stats.totalScanned,
      icon: ShieldCheck,
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
      description: "Total items processed",
    },
    {
      label: "Flagged",
      value: stats.flagged,
      icon: AlertTriangle,
      color: "text-destructive",
      bg: "bg-destructive/10",
      border: "border-destructive/20",
      description: "Potential misinformation",
    },
    {
      label: "High Priority",
      value: stats.highPriority,
      icon: TrendingUp,
      color: "text-warning",
      bg: "bg-warning/10",
      border: "border-warning/20",
      description: "Needs immediate review",
    },
    {
      label: "Avg Confidence",
      value: `${stats.avgConfidence}%`,
      icon: CheckCircle,
      color: "text-success",
      bg: "bg-success/10",
      border: "border-success/20",
      description: "AI detection accuracy",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">

          {/* ── Welcome Header ── */}
          <div className="rounded-2xl border border-border bg-gradient-to-r from-card to-muted/40 p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">👋</span>
                  <p className="text-sm font-medium text-muted-foreground">{getGreeting()}, Analyst</p>
                </div>
                <h1 className="text-3xl font-orbitron font-bold text-foreground">
                  FactSeeker Dashboard
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  AI Misinformation & Fact-Checking Command Center
                </p>
              </div>
              <div className="flex flex-col items-start sm:items-end gap-2">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${isApiConnected
                    ? "bg-success/10 border-success/30 text-success"
                    : "bg-destructive/10 border-destructive/30 text-destructive"
                  }`}>
                  {isApiConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                  {isApiConnected ? "Live — Connected to FastAPI Backend" : "Disconnected (Start start_backend.ps1)"}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-xs"
                  onClick={() => {
                    fetchDashboardData();
                    toast.info("Dashboard data refreshed");
                  }}
                >
                  <RefreshCw className="h-3 w-3" />
                  Refresh Feed
                </Button>
              </div>
            </div>
          </div>

          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card) => (
              <Card
                key={card.label}
                className={`p-5 border ${card.border} bg-card hover:shadow-md transition-all duration-200 group`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {card.label}
                    </p>
                    <p className={`mt-2 text-3xl font-bold ${card.color}`}>{card.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{card.description}</p>
                  </div>
                  <div className={`p-2.5 rounded-xl ${card.bg} group-hover:scale-110 transition-transform`}>
                    <card.icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* ── AI Claim Scanner ── */}
          <Card className="p-6 bg-card border-2 border-primary/25 rounded-2xl shadow-md">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-primary/10">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Verify Any Claim Live</h2>
                <p className="text-xs text-muted-foreground">
                  Enter news, statements or headlines for multi-agent RAG verification
                </p>
              </div>
            </div>

            {/* Suggested examples */}
            <div className="mb-4 mt-3">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="h-3.5 w-3.5 text-warning" />
                <span className="text-xs text-muted-foreground font-medium">Try an example:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {exampleClaims.map((claim) => (
                  <button
                    key={claim}
                    onClick={() => handleVerifyClaim(claim)}
                    disabled={scanning}
                    className="text-xs px-3 py-1.5 rounded-full border border-border bg-muted/50 hover:bg-primary/10 hover:border-primary/40 hover:text-primary transition-all duration-150 disabled:opacity-50 text-muted-foreground"
                  >
                    "{claim}"
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Input
                placeholder="Type or paste a claim to verify…"
                value={claimInput}
                onChange={(e) => setClaimInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleVerifyClaim()}
                disabled={scanning}
                className="flex-1 bg-background border-border rounded-xl h-11"
              />
              <Button
                onClick={() => handleVerifyClaim()}
                disabled={scanning || !claimInput.trim()}
                variant="hero"
                className="gap-2 px-5 h-11 rounded-xl"
              >
                {scanning ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {scanning ? "Verifying…" : "Verify Claim"}
              </Button>
            </div>

            {/* Progress steps */}
            {scanning && (
              <div className="mt-4 space-y-3">
                <div className="flex gap-1.5">
                  {scanSteps.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i <= scanStep ? "bg-primary" : "bg-muted"
                        }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2 text-sm text-primary font-medium animate-pulse">
                  <Activity className="h-4 w-4" />
                  {scanStatus}
                </div>
              </div>
            )}

            {/* Result */}
            {scanResult && !scanning && (
              <div
                className={`mt-4 p-4 rounded-xl border text-left ${scanResult.flagged
                    ? "bg-destructive/10 border-destructive/30"
                    : "bg-success/10 border-success/30"
                  }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {scanResult.flagged ? (
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                    ) : (
                      <CheckCircle className="h-5 w-5 text-success" />
                    )}
                    <h4 className={`font-orbitron font-bold text-sm ${scanResult.flagged ? "text-destructive" : "text-success"}`}>
                      {scanResult.flagged ? `⚠️ Flagged Misinformation [${scanResult.verdict || "FALSE"}]` : "✅ Verified as Safe / Authentic"}
                    </h4>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {scanResult.confidence || 90}% Confidence
                  </Badge>
                </div>
                <p className="text-sm text-foreground leading-relaxed">
                  {scanResult.alert?.explanation || scanResult.explanation}
                </p>

                {scanResult.sources && scanResult.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border/40">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Retrieved Grounding Sources:</p>
                    <div className="space-y-1.5">
                      {scanResult.sources.map((src: any, idx: number) => (
                        <a
                          key={idx}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 text-xs text-primary hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span className="font-semibold">{src.name}</span>: {src.snippet?.slice(0, 100)}...
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* ── Operations Tabs ── */}
          <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <Tabs defaultValue="overview">
              <div className="px-6 pt-5 pb-0 border-b border-border">
                <h2 className="text-lg font-semibold text-foreground mb-4">Operations Center</h2>
                <TabsList className="bg-transparent border-0 p-0 h-auto gap-1 -mb-px">
                  <TabsTrigger
                    value="overview"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary pb-3 px-4 text-sm font-medium transition-colors"
                  >
                    <Activity className="h-4 w-4 mr-1.5" /> Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value="workflow"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary pb-3 px-4 text-sm font-medium transition-colors"
                  >
                    <Bot className="h-4 w-4 mr-1.5" /> Workflow Graph
                  </TabsTrigger>
                  <TabsTrigger
                    value="feed"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary pb-3 px-4 text-sm font-medium transition-colors"
                  >
                    <Filter className="h-4 w-4 mr-1.5" /> Live Feed
                    {feedItems.filter((f) => f.status === "flagged").length > 0 && (
                      <span className="ml-2 bg-destructive text-destructive-foreground text-xs rounded-full px-1.5 py-0.5 font-bold">
                        {feedItems.filter((f) => f.status === "flagged").length}
                      </span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger
                    value="analytics"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary pb-3 px-4 text-sm font-medium transition-colors"
                  >
                    <BarChart3 className="h-4 w-4 mr-1.5" /> Analytics
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Overview Tab */}
              <TabsContent value="overview" className="p-6 mt-0">
                <div className="space-y-6">
                  <DynamicWorkflowPipeline currentStep={scanStep} isScanning={scanning} />

                  <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
                    <div className="space-y-6">
                      <TrendChart />
                    </div>

                    <div className="space-y-4">
                      <div className="rounded-xl border border-border bg-card p-5">
                        <h3 className="font-semibold text-foreground mb-4">Source Breakdown</h3>
                        <ContentTypeChart />
                      </div>

                      <div className="rounded-xl border border-warning/25 bg-warning/8 p-4">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs font-semibold text-warning mb-1">System Health Alert</p>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              Real-time multi-agent bridge active. Scans evaluate claims against Google News & HuggingFace models.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Workflow Tab */}
              <TabsContent value="workflow" className="p-6 mt-0">
                <div className="space-y-6">
                  <DynamicWorkflowPipeline currentStep={scanStep} isScanning={scanning} />
                  <AgentActivityPanel />
                </div>
              </TabsContent>

              {/* Live Feed Tab */}
              <TabsContent value="feed" className="p-6 mt-0">
                <div className="space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by content, platform, or author…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 bg-background rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs text-muted-foreground self-center mr-1">Status:</span>
                    {(["all", "flagged", "verified", "under_review"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 font-medium ${statusFilter === s
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                          }`}
                      >
                        {s === "all" ? "All" : s === "under_review" ? "Under Review" : s.charAt(0).toUpperCase() + s.slice(1)}
                      </button>
                    ))}
                    <span className="text-xs text-muted-foreground self-center ml-3 mr-1">Type:</span>
                    {(["all", "text", "image", "video"] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setContentFilter(t)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 font-medium ${contentFilter === t
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                          }`}
                      >
                        {t === "all" ? "All Types" : t.charAt(0).toUpperCase() + t.slice(1)}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{filteredFeed.length} items shown</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Click any item to inspect details
                    </span>
                  </div>

                  <ScrollArea className="max-h-[560px]">
                    <div className="space-y-3">
                      {filteredFeed.map((item) => {
                        const rawAlert = rawAlerts.find((a) => a.id === item.id);
                        return (
                          <FeedItem
                            key={item.id}
                            item={item}
                            onClick={() => setSelectedAlert(rawAlert || item)}
                          />
                        );
                      })}
                      {filteredFeed.length === 0 && (
                        <div className="rounded-xl border border-dashed border-border p-10 text-center">
                          <Search className="h-8 w-8 text-muted-foreground mx-auto mb-3 opacity-50" />
                          <p className="text-sm font-medium text-muted-foreground">No feed items match filters</p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </TabsContent>

              {/* Analytics Tab */}
              <TabsContent value="analytics" className="p-6 mt-0">
                <div className="grid gap-6 xl:grid-cols-2">
                  <div className="rounded-xl border border-border bg-card p-5">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Flagged Posts Trend</h3>
                    <TrendChart />
                  </div>

                  <div className="rounded-xl border border-border bg-card p-5">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Modality Share</h3>
                    <ContentTypeChart />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <AgentActivityPanel />
        </div>
      </main>

      {/* Alert Details Dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={(open) => !open && setSelectedAlert(null)}>
        <DialogContent className="max-w-xl bg-card border-2 border-primary/30">
          <DialogHeader>
            <DialogTitle className="text-xl font-orbitron text-foreground flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Claim Telemetry Inspection
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Detailed multi-agent breakdown and grounded sources for this item.
            </DialogDescription>
          </DialogHeader>

          {selectedAlert && (
            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{selectedAlert.platform || "Social Media"}</span>
                  <Badge variant="outline">{selectedAlert.severity || "medium"} severity</Badge>
                </div>
                <p className="text-sm text-foreground font-medium">{selectedAlert.description || selectedAlert.content}</p>
              </div>

              <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary">Verdict: {selectedAlert.verdict || "FALSE"}</span>
                  <span className="text-xs text-primary font-bold">{selectedAlert.confidence || 85}% Confidence</span>
                </div>
                <p className="text-xs text-foreground leading-relaxed">{selectedAlert.explanation || "Verification report produced by LLM Verifier against retrieved evidence."}</p>
              </div>

              {selectedAlert.sources && selectedAlert.sources.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-foreground">Grounding Evidence Sources:</h4>
                  {selectedAlert.sources.map((s: any, i: number) => (
                    <div key={i} className="p-3 rounded-lg border border-border text-xs bg-background">
                      <a href={s.url} target="_blank" rel="noreferrer" className="font-bold text-primary hover:underline flex items-center gap-1">
                        {s.name} <ExternalLink className="h-3 w-3" />
                      </a>
                      <p className="text-muted-foreground mt-1">{s.snippet}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteAlert(selectedAlert.id)}
                  className="gap-1 text-xs"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
                <div className="flex gap-2">
                  {selectedAlert.status !== "acknowledged" && selectedAlert.status !== "under_review" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateStatus(selectedAlert.id, "acknowledged")}
                    >
                      Acknowledge
                    </Button>
                  )}
                  {selectedAlert.status !== "resolved" && selectedAlert.status !== "verified" && (
                    <Button
                      size="sm"
                      className="bg-success text-success-foreground hover:bg-success/90"
                      onClick={() => handleUpdateStatus(selectedAlert.id, "resolved")}
                    >
                      Mark Resolved
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
