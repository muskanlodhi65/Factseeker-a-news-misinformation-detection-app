import { useMemo, useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { MetricCard } from "@/components/MetricCard";
import { FeedItem, FeedItemData } from "@/components/FeedItem";
import { AgentActivityPanel } from "@/components/AgentActivityPanel";
import { TrendChart } from "@/components/TrendChart";
import { ContentTypeChart } from "@/components/ContentTypeChart";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FileText,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Search,
  Filter,
  BarChart3,
  ShieldCheck,
  Clock,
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

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [statusFilter, setStatusFilter] = useState<"all" | "flagged" | "verified" | "under_review">("all");
  const [contentFilter, setContentFilter] = useState<"all" | "text" | "image" | "video">("all");
  const [search, setSearch] = useState("");
  const [feedItems, setFeedItems] = useState<FeedItemData[]>([]);

  useEffect(() => {
    setFeedItems(mockFeedData);
    const interval = setInterval(() => {
      const newItem: FeedItemData = {
        id: Date.now().toString(),
        platform: ["Twitter/X", "Reddit", "WhatsApp"][Math.floor(Math.random() * 3)],
        content: "New content detected and being analyzed by detection agents...",
        author: "@newuser",
        timestamp: "Just now",
        status: "under_review",
        confidence: Math.floor(Math.random() * 30) + 70,
        contentType: ["text", "image", "video"][Math.floor(Math.random() * 3)] as "text" | "image" | "video",
      };

      setFeedItems((prev) => [newItem, ...prev].slice(0, 10));
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const filteredFeed = useMemo(() => {
    return feedItems.filter((item) => {
      const statusMatch = statusFilter === "all" || item.status === statusFilter;
      const typeMatch = contentFilter === "all" || item.contentType === contentFilter;
      const searchMatch = item.content.toLowerCase().includes(search.toLowerCase()) ||
        item.platform.toLowerCase().includes(search.toLowerCase()) ||
        item.author.toLowerCase().includes(search.toLowerCase());
      return statusMatch && typeMatch && searchMatch;
    });
  }, [feedItems, statusFilter, contentFilter, search]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Dashboard</p>
                <h1 className="mt-3 text-4xl font-orbitron font-bold text-foreground">FactSeeker Operations Center</h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
                  Monitor verified claims, high-risk alerts, and agent activity in real-time with advanced filtering and analytics.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button variant="hero" size="sm" className="gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  High Priority Alerts
                </Button>
                <Button variant="outline" size="sm" className="gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Performance View
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Command center</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Filter the live feed, review agent status, and explore the current misinformation landscape.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-3xl border border-border bg-background/80 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Verified</p>
                  <p className="mt-2 text-3xl font-bold text-success">1,234</p>
                </div>
                <div className="rounded-3xl border border-border bg-background/80 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Flagged</p>
                  <p className="mt-2 text-3xl font-bold text-destructive">847</p>
                </div>
                <div className="rounded-3xl border border-border bg-background/80 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Live alerts</p>
                  <p className="mt-2 text-3xl font-bold text-primary">23</p>
                </div>
                <div className="rounded-3xl border border-border bg-background/80 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Confidence</p>
                  <p className="mt-2 text-3xl font-bold text-foreground">92%</p>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-6">
              <Tabs defaultValue="overview" onValueChange={(value) => setActiveTab(value)}>
                <TabsList className="grid w-full grid-cols-3 gap-2">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="feed">Feed</TabsTrigger>
                  <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                  <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                    <div className="space-y-6">
                      <div className="rounded-3xl border border-border bg-background/80 p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Active agent pipeline</p>
                            <h3 className="text-2xl font-semibold text-foreground">4 agents online</h3>
                          </div>
                          <Button variant="outline" size="sm" className="gap-2">
                            <Filter className="h-4 w-4" />
                            Adjust Filters
                          </Button>
                        </div>
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                          <div className="rounded-3xl border border-border bg-card p-5">
                            <p className="text-sm text-muted-foreground">Average verification time</p>
                            <p className="mt-3 text-3xl font-bold text-primary">1.4s</p>
                          </div>
                          <div className="rounded-3xl border border-border bg-card p-5">
                            <p className="text-sm text-muted-foreground">Impact score threshold</p>
                            <p className="mt-3 text-3xl font-bold text-success">87</p>
                          </div>
                        </div>
                      </div>

                      <TrendChart />
                    </div>

                    <div className="space-y-6">
                      <div className="rounded-3xl border border-border bg-card p-6">
                        <h3 className="text-xl font-semibold text-foreground mb-4">Source breakdown</h3>
                        <ContentTypeChart />
                      </div>
                      <div className="rounded-3xl border border-border bg-card p-6">
                        <h3 className="text-xl font-semibold text-foreground mb-3">Recent alert note</h3>
                        <p className="text-sm text-muted-foreground leading-7">
                          The system has detected a spike in health misinformation across WhatsApp and Twitter. High-risk items are prioritized for immediate verification and alerting.
                        </p>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="feed">
                  <div className="space-y-6">
                    <div className="grid gap-4 xl:grid-cols-[1fr_280px]">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <Button variant={statusFilter === "all" ? "hero" : "outline"} size="sm" onClick={() => setStatusFilter("all")}>All</Button>
                        <Button variant={statusFilter === "flagged" ? "hero" : "outline"} size="sm" onClick={() => setStatusFilter("flagged")}>Flagged</Button>
                        <Button variant={statusFilter === "verified" ? "hero" : "outline"} size="sm" onClick={() => setStatusFilter("verified")}>Verified</Button>
                        <Button variant={statusFilter === "under_review" ? "hero" : "outline"} size="sm" onClick={() => setStatusFilter("under_review")}>Review</Button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <Button variant={contentFilter === "all" ? "hero" : "outline"} size="sm" onClick={() => setContentFilter("all")}>All Types</Button>
                        <Button variant={contentFilter === "text" ? "hero" : "outline"} size="sm" onClick={() => setContentFilter("text")}>Text</Button>
                        <Button variant={contentFilter === "image" ? "hero" : "outline"} size="sm" onClick={() => setContentFilter("image")}>Image</Button>
                        <Button variant={contentFilter === "video" ? "hero" : "outline"} size="sm" onClick={() => setContentFilter("video")}>Video</Button>
                      </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
                      <Input
                        placeholder="Search feed, source, or author"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full"
                      />
                      <Button variant="outline" size="sm" className="gap-2">
                        <Search className="h-4 w-4" />
                        Search
                      </Button>
                    </div>

                    <div className="rounded-3xl border border-border bg-background/80 p-4">
                      <ScrollArea className="max-h-[560px]">
                        <div className="space-y-4">
                          {filteredFeed.map((item) => (
                            <FeedItem key={item.id} item={item} />
                          ))}
                          {filteredFeed.length === 0 && (
                            <div className="rounded-3xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
                              No items match your filter. Adjust status or type to continue.
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="analytics">
                  <div className="grid gap-6 xl:grid-cols-2">
                    <div className="rounded-3xl border border-border bg-card p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Misinformation momentum</p>
                          <h3 className="text-2xl font-semibold text-foreground">Trending topics</h3>
                        </div>
                        <Clock className="h-6 w-6 text-primary" />
                      </div>
                      <div className="mt-6">
                        <TrendChart />
                      </div>
                    </div>

                    <div className="rounded-3xl border border-border bg-card p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Content breakdown</p>
                          <h3 className="text-2xl font-semibold text-foreground">Modality share</h3>
                        </div>
                        <BarChart3 className="h-6 w-6 text-success" />
                      </div>
                      <div className="mt-6">
                        <ContentTypeChart />
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Agent health</p>
                  <h2 className="text-2xl font-semibold text-foreground">Operational status</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="border-success text-success">Active</Badge>
                  <Badge variant="outline" className="border-warning text-warning">Reviewing</Badge>
                  <Badge variant="outline" className="border-destructive text-destructive">High Risk</Badge>
                </div>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-border bg-background/80 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Scheduled checks</p>
                  <p className="mt-3 text-3xl font-bold text-foreground">5,431</p>
                </div>
                <div className="rounded-3xl border border-border bg-background/80 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Retried tasks</p>
                  <p className="mt-3 text-3xl font-bold text-primary">124</p>
                </div>
                <div className="rounded-3xl border border-border bg-background/80 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Alerts sent</p>
                  <p className="mt-3 text-3xl font-bold text-success">328</p>
                </div>
              </div>
            </div>

            <AgentActivityPanel />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
