import { useMemo, useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { FeedItem, FeedItemData } from "@/components/FeedItem";
import { AgentActivityPanel } from "@/components/AgentActivityPanel";
import { TrendChart } from "@/components/TrendChart";
import { ContentTypeChart } from "@/components/ContentTypeChart";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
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
  Zap,
  BarChart3,
  Filter,
  ChevronRight,
  Bot,
  Wifi,
  WifiOff,
  Send,
  Lightbulb,
} from "lucide-react";

const mockFeedData: FeedItemData[] = [
  {
    id: "1",
    platform: "Twitter/X",
    content:
      "BREAKING: Unverified claims about election fraud spreading rapidly across social media platforms...",
    author: "@newsaccount",
    timestamp: "2 min ago",
    status: "flagged",
    confidence: 87,
    contentType: "text",
  },
  {
    id: "2",
    platform: "Reddit",
    content:
      "Fact-checked: The recent health study has been verified by multiple independent sources...",
    author: "u/factchecker",
    timestamp: "5 min ago",
    status: "verified",
    confidence: 95,
    contentType: "text",
  },
  {
    id: "3",
    platform: "WhatsApp",
    content:
      "Viral image claiming to show disaster scene requires verification from multiple sources...",
    author: "+1234567890",
    timestamp: "12 min ago",
    status: "under_review",
    confidence: 72,
    contentType: "image",
  },
  {
    id: "4",
    platform: "Twitter/X",
    content:
      "Video showing alleged government conspiracy detected with AI deepfake signatures...",
    author: "@anonymoususer",
    timestamp: "18 min ago",
    status: "flagged",
    confidence: 91,
    contentType: "video",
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
  const [isApiConnected, setIsApiConnected] = useState(false);
  const [reloadTrigger, setReloadTrigger] = useState(0);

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

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const statsRes = await fetch("http://localhost:8000/api/stats");
        if (statsRes.ok) {
          const activeStats = await statsRes.json();
          setStats({
            totalScanned: activeStats.totalScanned,
            flagged: activeStats.flagged,
            highPriority: activeStats.highPriority,
            mediumPriority: activeStats.mediumPriority,
            newAlerts: activeStats.newAlerts,
            resolved: activeStats.resolved,
            avgConfidence: activeStats.avgConfidence,
          });
        }

        const alertsRes = await fetch("http://localhost:8000/api/alerts");
        if (alertsRes.ok) {
          const alertsData = await alertsRes.json();
          const mappedAlerts: FeedItemData[] = alertsData.map((alert: any) => ({
            id: alert.id,
            platform: alert.platform,
            content: alert.description,
            author: "@ai_agent",
            timestamp: alert.timestamp,
            status: alert.status === "resolved" ? "verified" : "flagged",
            confidence: alert.confidence,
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

    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, [reloadTrigger]);

  const scanSteps = [
    "🤖 Ingesting claim content...",
    "🔍 Running NLP classifier...",
    "📚 Querying Google News RSS...",
    "🧠 Running HuggingFace LLM Verifier...",
    "🚨 Finalising verdict...",
  ];

  const handleVerifyClaim = async (claim?: string) => {
    const text = claim || claimInput;
    if (!text.trim()) return;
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
    }, 1200);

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
        setReloadTrigger((prev) => prev + 1);
      } else {
        throw new Error("Non-OK response");
      }
    } catch {
      clearInterval(interval);
      setTimeout(() => {
        setScanResult({
          flagged: true,
          alert: {
            verdict: "FALSE",
            explanation:
              "Offline Preview: This is a simulated result. Boot up the FastAPI server on port 8000 for real-time AI verification using your HuggingFace NLP and Google News RSS models!",
          },
        });
        setScanning(false);
      }, 800);
    } finally {
      setScanning(false);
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
      icon: Zap,
      color: "text-warning",
      bg: "bg-warning/10",
      border: "border-warning/20",
      description: "Needs immediate review",
    },
    {
      label: "Avg Confidence",
      value: `${stats.avgConfidence}%`,
      icon: TrendingUp,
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
                  Your AI-powered misinformation detection command center
                </p>
              </div>
              <div className="flex flex-col items-start sm:items-end gap-2">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
                  isApiConnected
                    ? "bg-success/10 border-success/30 text-success"
                    : "bg-muted border-border text-muted-foreground"
                }`}>
                  {isApiConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                  {isApiConnected ? "Live — Connected to AI Agents" : "Standalone Mode (Demo Data)"}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-xs"
                  onClick={() => setReloadTrigger((prev) => prev + 1)}
                >
                  <RefreshCw className="h-3 w-3" />
                  Refresh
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
                <h2 className="text-lg font-semibold text-foreground">Check a Claim</h2>
                <p className="text-xs text-muted-foreground">
                  Enter any statement and our AI pipeline will verify it instantly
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
                    {claim}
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
                {scanning ? "Verifying…" : "Verify"}
              </Button>
            </div>

            {/* Progress steps */}
            {scanning && (
              <div className="mt-4 space-y-3">
                <div className="flex gap-1.5">
                  {scanSteps.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                        i <= scanStep ? "bg-primary" : "bg-muted"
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
                className={`mt-4 p-4 rounded-xl border ${
                  scanResult.flagged
                    ? "bg-destructive/8 border-destructive/25"
                    : "bg-success/8 border-success/25"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {scanResult.flagged ? (
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-success" />
                  )}
                  <h4 className={`font-semibold text-sm ${scanResult.flagged ? "text-destructive" : "text-success"}`}>
                    {scanResult.flagged ? "⚠️ Potential Misinformation Detected" : "✅ Claim Verified as Safe"}
                  </h4>
                  {scanResult.confidence && (
                    <Badge variant="outline" className="ml-auto text-xs">
                      {scanResult.confidence}% confidence
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-foreground leading-relaxed">
                  {scanResult.flagged
                    ? scanResult.alert?.explanation
                    : scanResult.explanation}
                </p>
              </div>
            )}
          </Card>

          {/* ── Main Tabs ── */}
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
                    value="feed"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary pb-3 px-4 text-sm font-medium transition-colors"
                  >
                    <Filter className="h-4 w-4 mr-1.5" /> Live Feed
                    {feedItems.filter((f) => f.status === "flagged").length > 0 && (
                      <span className="ml-2 bg-destructive text-destructive-foreground text-xs rounded-full px-1.5 py-0.5">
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
                <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
                  <div className="space-y-6">
                    {/* Quick agent status */}
                    <div className="rounded-xl border border-border bg-muted/30 p-5">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Bot className="h-5 w-5 text-primary" />
                          <h3 className="font-semibold text-foreground">Agent Pipeline</h3>
                        </div>
                        <Badge className="bg-success/15 text-success border-success/30 text-xs">
                          4 Agents Online
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { name: "Detection Agent", speed: "1.2s avg", icon: Search, color: "text-primary" },
                          { name: "Verification Agent", speed: "Impact: 87", icon: ShieldCheck, color: "text-success" },
                          { name: "Alert Agent", speed: "3 channels", icon: Zap, color: "text-warning" },
                          { name: "RAG Retriever", speed: "News RSS", icon: Activity, color: "text-accent" },
                        ].map((agent) => (
                          <div key={agent.name} className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border">
                            <agent.icon className={`h-4 w-4 ${agent.color} flex-shrink-0`} />
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-foreground truncate">{agent.name}</p>
                              <p className="text-xs text-muted-foreground">{agent.speed}</p>
                            </div>
                            <div className="h-1.5 w-1.5 bg-success rounded-full animate-pulse ml-auto flex-shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>
                    <TrendChart />
                  </div>

                  <div className="space-y-4">
                    {/* Source breakdown */}
                    <div className="rounded-xl border border-border bg-card p-5">
                      <h3 className="font-semibold text-foreground mb-4">Source Breakdown</h3>
                      <ContentTypeChart />
                    </div>

                    {/* Alert note */}
                    <div className="rounded-xl border border-warning/25 bg-warning/8 p-4">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-warning mb-1">Active Alert</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            Spike in health misinformation detected across WhatsApp & Twitter. High-risk items are prioritised for immediate review.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Quick link to feed */}
                    <button
                      className="w-full flex items-center justify-between p-4 rounded-xl border border-border bg-muted/30 hover:bg-primary/5 hover:border-primary/30 transition-all duration-200 group"
                    >
                      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <Filter className="h-4 w-4 text-primary" />
                        View flagged items
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </button>
                  </div>
                </div>
              </TabsContent>

              {/* Feed Tab */}
              <TabsContent value="feed" className="p-6 mt-0">
                <div className="space-y-4">
                  {/* Filters row */}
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
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 font-medium ${
                          statusFilter === s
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
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 font-medium ${
                          contentFilter === t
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
                      <Clock className="h-3 w-3" /> Auto-refreshes every 5s
                    </span>
                  </div>

                  <ScrollArea className="max-h-[560px]">
                    <div className="space-y-3">
                      {filteredFeed.map((item) => (
                        <FeedItem key={item.id} item={item} />
                      ))}
                      {filteredFeed.length === 0 && (
                        <div className="rounded-xl border border-dashed border-border p-10 text-center">
                          <Search className="h-8 w-8 text-muted-foreground mx-auto mb-3 opacity-50" />
                          <p className="text-sm font-medium text-muted-foreground">No items match your filters</p>
                          <p className="text-xs text-muted-foreground mt-1">Try adjusting status or type filters</p>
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
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Momentum</p>
                        <h3 className="text-lg font-semibold text-foreground">Flagged Posts Trend</h3>
                      </div>
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <TrendChart />
                  </div>

                  <div className="rounded-xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Content</p>
                        <h3 className="text-lg font-semibold text-foreground">Modality Share</h3>
                      </div>
                      <BarChart3 className="h-5 w-5 text-success" />
                    </div>
                    <ContentTypeChart />
                  </div>

                  {/* System health */}
                  <div className="xl:col-span-2 rounded-xl border border-border bg-muted/30 p-5">
                    <h3 className="font-semibold text-foreground mb-4">System Health</h3>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { label: "Scheduled Checks", value: "5,431", color: "text-foreground" },
                        { label: "Retried Tasks", value: "124", color: "text-primary" },
                        { label: "Alerts Sent", value: String(stats.flagged), color: "text-success" },
                      ].map((item) => (
                        <div key={item.label} className="rounded-xl border border-border bg-card p-4 text-center">
                          <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
                          <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* ── Agent Activity ── */}
          <AgentActivityPanel />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
