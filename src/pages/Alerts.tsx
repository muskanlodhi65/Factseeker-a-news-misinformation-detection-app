import { Sidebar } from "@/components/Sidebar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertTriangle, Bell, CheckCircle, Clock, Filter, Trash2, RefreshCw, ExternalLink } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface Alert {
  id: string;
  title: string;
  description: string;
  severity: "high" | "medium" | "low";
  platform: string;
  timestamp: string;
  status: "new" | "acknowledged" | "resolved";
  confidence: number;
  verdict?: string;
  explanation?: string;
  sources?: any[];
}

const mockAlerts: Alert[] = [
  {
    id: "1",
    title: "High-Risk Medical Misinformation",
    description: "Viral post claiming that drinking tea cures cancer 100% guaranteed in just three hours.",
    severity: "high",
    platform: "WhatsApp",
    timestamp: "10 min ago",
    status: "new",
    confidence: 88,
    verdict: "FALSE",
    explanation: "No medical evidence supports that tea cures cancer.",
  },
  {
    id: "2",
    title: "Flat Earth Theory Flagged",
    description: "Conspiracy claims asserting the moon landing was staged and the Earth is flat.",
    severity: "medium",
    platform: "Twitter/X",
    timestamp: "1 hour ago",
    status: "acknowledged",
    confidence: 85,
    verdict: "FALSE",
    explanation: "Scientific evidence and satellite imagery confirm the Earth is round.",
  },
];

const Alerts = () => {
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isApiConnected, setIsApiConnected] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const fetchAlerts = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/alerts");
      if (response.ok) {
        const data = await response.json();
        setAlerts(data);
        setIsApiConnected(true);
      } else {
        throw new Error("API responded with an error");
      }
    } catch (error) {
      setAlerts(mockAlerts);
      setIsApiConnected(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: "acknowledged" | "resolved") => {
    try {
      const response = await fetch(`http://localhost:8000/api/alerts/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        const updatedAlert = await response.json();
        setAlerts((prev) => prev.map((a) => (a.id === id ? updatedAlert : a)));
        toast.success(`Alert marked as ${newStatus}`);
        if (selectedAlert?.id === id) {
          setSelectedAlert(updatedAlert);
        }
        return;
      }
    } catch (error) {
      console.error(error);
    }
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a)));
    toast.success(`Alert updated to ${newStatus}`);
  };

  const handleDeleteAlert = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/alerts/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Alert deleted");
        setAlerts((prev) => prev.filter((a) => a.id !== id));
        if (selectedAlert?.id === id) setSelectedAlert(null);
        return;
      }
    } catch (error) {
      console.error(error);
    }
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    toast.success("Alert removed");
    if (selectedAlert?.id === id) setSelectedAlert(null);
  };

  const handleClearAll = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/alerts/clear", { method: "POST" });
      if (res.ok) {
        toast.success("All alerts cleared");
        setAlerts([]);
        return;
      }
    } catch (error) {
      console.error(error);
    }
    setAlerts([]);
    toast.success("All alerts cleared");
  };

  const severityConfig = {
    high: {
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      borderColor: "border-destructive/50",
    },
    medium: {
      color: "text-warning",
      bgColor: "bg-warning/10",
      borderColor: "border-warning/50",
    },
    low: {
      color: "text-success",
      bgColor: "bg-success/10",
      borderColor: "border-success/50",
    },
  };

  const statusConfig = {
    new: { label: "New", icon: Bell, color: "text-primary" },
    acknowledged: { label: "Acknowledged", icon: Clock, color: "text-warning" },
    resolved: { label: "Resolved", icon: CheckCircle, color: "text-success" },
  };

  const filteredAlerts = filter === "all" ? alerts : alerts.filter((alert) => alert.severity === filter);

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 lg:ml-64 p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-orbitron font-bold text-foreground mb-2">
                Alerts Dashboard
              </h1>
              <p className="text-muted-foreground font-sans">
                Real-time notifications for flagged misinformation claims
                {isApiConnected ? (
                  <span className="text-success ml-2 font-bold">• Connected to Live AI Backend</span>
                ) : (
                  <span className="text-muted-foreground ml-2">• Offline Mode</span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => fetchAlerts()} className="gap-1.5 text-xs">
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </Button>
              {alerts.length > 0 && (
                <Button variant="destructive" size="sm" onClick={handleClearAll} className="gap-1.5 text-xs">
                  <Trash2 className="h-3.5 w-3.5" /> Clear All
                </Button>
              )}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as typeof filter)}
                  className="bg-card border border-border rounded-lg px-3 py-1.5 text-xs font-sans text-foreground"
                >
                  <option value="all">All Severities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="p-6 bg-card border-2 border-destructive/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-sans text-muted-foreground">High Priority</p>
                  <p className="text-3xl font-orbitron font-bold text-destructive mt-2">
                    {alerts.filter((a) => a.severity === "high").length}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
            </Card>

            <Card className="p-6 bg-card border-2 border-warning/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-sans text-muted-foreground">Medium Priority</p>
                  <p className="text-3xl font-orbitron font-bold text-warning mt-2">
                    {alerts.filter((a) => a.severity === "medium").length}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-warning" />
              </div>
            </Card>

            <Card className="p-6 bg-card border-2 border-primary/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-sans text-muted-foreground">New Alerts</p>
                  <p className="text-3xl font-orbitron font-bold text-primary mt-2">
                    {alerts.filter((a) => a.status === "new").length}
                  </p>
                </div>
                <Bell className="h-8 w-8 text-primary" />
              </div>
            </Card>

            <Card className="p-6 bg-card border-2 border-success/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-sans text-muted-foreground">Resolved</p>
                  <p className="text-3xl font-orbitron font-bold text-success mt-2">
                    {alerts.filter((a) => a.status === "resolved").length}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-success" />
              </div>
            </Card>
          </div>

          {/* Alerts List */}
          <Card className="p-6 bg-card border border-border">
            <h2 className="text-2xl font-orbitron font-bold text-foreground mb-6">
              Alert Feed
            </h2>

            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-4">
                {filteredAlerts.map((alert) => {
                  const severityStyle = severityConfig[alert.severity] || severityConfig.low;
                  const statusInfo = statusConfig[alert.status] || statusConfig.new;
                  const StatusIcon = statusInfo.icon;

                  return (
                    <Card
                      key={alert.id}
                      className={`p-6 border-2 ${severityStyle.borderColor} ${severityStyle.bgColor} hover:scale-[1.005] transition-all duration-200`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <AlertTriangle className={`h-5 w-5 ${severityStyle.color}`} />
                              <h3 className="text-lg font-orbitron font-semibold text-foreground">
                                {alert.title}
                              </h3>
                            </div>
                            <p className="text-sm font-sans text-muted-foreground mb-2 font-semibold">
                              {alert.description}
                            </p>
                            {alert.explanation && (
                              <div className="text-sm font-sans text-foreground bg-background/50 p-3 rounded-lg border border-border/40 mt-2">
                                <span className="font-bold text-primary">AI Factcheck Verdict [{alert.verdict || "VERDICT"}]:</span> {alert.explanation}
                              </div>
                            )}
                          </div>

                          <Badge
                            variant="outline"
                            className={`uppercase text-xs font-bold ${severityStyle.color}`}
                          >
                            {alert.severity}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-4 flex-wrap">
                          <div className="flex items-center gap-2">
                            <StatusIcon className={`h-4 w-4 ${statusInfo.color}`} />
                            <span className="text-xs font-sans text-muted-foreground">
                              {statusInfo.label}
                            </span>
                          </div>

                          <Badge variant="outline" className="text-xs">
                            {alert.platform}
                          </Badge>

                          <span className="text-xs text-muted-foreground">
                            Confidence: {alert.confidence}%
                          </span>

                          <span className="text-xs text-muted-foreground">
                            {alert.timestamp}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-border/40">
                          <div className="flex gap-2">
                            {alert.status === "new" && (
                              <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(alert.id, "acknowledged")}>
                                Acknowledge
                              </Button>
                            )}
                            {alert.status !== "resolved" && (
                              <Button size="sm" className="bg-success text-success-foreground hover:bg-success/90" onClick={() => handleUpdateStatus(alert.id, "resolved")}>
                                Mark Resolved
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" onClick={() => setSelectedAlert(alert)}>
                              View Details
                            </Button>
                          </div>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteAlert(alert.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
                {filteredAlerts.length === 0 && (
                  <div className="text-center p-12 text-muted-foreground">
                    No alerts found.
                  </div>
                )}
              </div>
            </ScrollArea>
          </Card>
        </div>
      </main>

      {/* Alert Detail Modal */}
      <Dialog open={!!selectedAlert} onOpenChange={(open) => !open && setSelectedAlert(null)}>
        <DialogContent className="max-w-xl bg-card border-2 border-primary/30">
          <DialogHeader>
            <DialogTitle className="text-xl font-orbitron text-foreground flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              {selectedAlert?.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Full Fact-Checking & Grounding Telemetry
            </DialogDescription>
          </DialogHeader>

          {selectedAlert && (
            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
                <p className="text-xs text-muted-foreground">Claim Content:</p>
                <p className="text-sm text-foreground font-medium">{selectedAlert.description}</p>
              </div>

              <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary">Verdict: {selectedAlert.verdict || "FALSE"}</span>
                  <span className="text-xs text-primary font-bold">{selectedAlert.confidence}% Confidence</span>
                </div>
                <p className="text-xs text-foreground leading-relaxed">{selectedAlert.explanation}</p>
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

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
                <Button variant="destructive" size="sm" onClick={() => handleDeleteAlert(selectedAlert.id)}>
                  Delete
                </Button>
                {selectedAlert.status !== "resolved" && (
                  <Button size="sm" className="bg-success text-success-foreground" onClick={() => handleUpdateStatus(selectedAlert.id, "resolved")}>
                    Mark Resolved
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Alerts;
