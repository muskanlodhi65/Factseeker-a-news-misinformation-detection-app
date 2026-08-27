import { Sidebar } from "@/components/Sidebar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, TrendingUp, AlertTriangle, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface Report {
  id: string;
  title: string;
  description: string;
  date: string;
  type: string;
  status: string;
  metrics: Record<string, string>;
}

const initialReports: Report[] = [
  {
    id: "1",
    title: "Daily Misinformation Summary",
    description: "Comprehensive analysis of flagged content and verification results",
    date: new Date().toISOString().split("T")[0],
    type: "Daily",
    status: "Ready",
    metrics: {
      totalPosts: "12,456",
      flagged: "847",
      verified: "1,234",
    },
  },
  {
    id: "2",
    title: "Weekly Trend Analysis",
    description: "Trending misinformation narratives and platform analysis",
    date: new Date().toISOString().split("T")[0],
    type: "Weekly",
    status: "Ready",
    metrics: {
      totalPosts: "87,234",
      flagged: "5,891",
      verified: "8,432",
    },
  },
  {
    id: "3",
    title: "High-Risk Alert Report",
    description: "Critical alerts and high-priority content analysis",
    date: new Date().toISOString().split("T")[0],
    type: "Alert-Based",
    status: "Ready",
    metrics: {
      highRisk: "23",
      mediumRisk: "145",
      lowRisk: "679",
    },
  },
  {
    id: "4",
    title: "Agent Performance Report",
    description: "Multi-agent system performance metrics and efficiency analysis",
    date: new Date().toISOString().split("T")[0],
    type: "System",
    status: "Ready",
    metrics: {
      accuracy: "96.2%",
      responseTime: "1.2s",
      uptime: "99.9%",
    },
  },
];

const Reports = () => {
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/reports");
        if (res.ok) {
          const data = await res.json();
          setReports(data);
        }
      } catch (err) {
        console.warn("Using offline reports mock", err);
      }
    };
    fetchReports();
  }, []);

  const downloadFile = (filename: string, content: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportAll = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/alerts");
      const alerts = res.ok ? await res.json() : [];
      const exportData = {
        exportedAt: new Date().toISOString(),
        system: "FactSeeker AI Misinformation Detection System",
        reports: reports,
        liveAlerts: alerts,
      };
      downloadFile(
        `FactSeeker_Full_Report_${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(exportData, null, 2),
        "application/json"
      );
      toast.success("Full telemetry report exported successfully!");
    } catch {
      downloadFile(
        `FactSeeker_Report_${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(reports, null, 2),
        "application/json"
      );
      toast.success("Reports exported!");
    }
  };

  const handleDownloadCSV = (report: Report) => {
    let csv = `Report Title,${report.title}\nDescription,${report.description}\nDate,${report.date}\nType,${report.type}\n\nMetric,Value\n`;
    Object.entries(report.metrics).forEach(([k, v]) => {
      csv += `${k},${v}\n`;
    });
    downloadFile(`${report.title.replace(/\s+/g, "_")}.csv`, csv, "text/csv");
    toast.success(`Downloaded ${report.title} as CSV`);
  };

  const handleDownloadJSON = (report: Report) => {
    downloadFile(
      `${report.title.replace(/\s+/g, "_")}.json`,
      JSON.stringify(report, null, 2),
      "application/json"
    );
    toast.success(`Downloaded ${report.title} as JSON`);
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 lg:ml-64 p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-orbitron font-bold text-foreground mb-2">
                Reports & Export Center
              </h1>
              <p className="text-muted-foreground font-sans">
                Export and analyze multi-agent detection reports and system metrics
              </p>
            </div>
            <Button onClick={handleExportAll} className="bg-primary text-primary-foreground hover:bg-primary/90 font-orbitron font-semibold text-xs gap-2">
              <Download className="h-4 w-4" />
              Export All Data
            </Button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="p-6 bg-card border-2 border-primary/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-sans text-muted-foreground">Reports Generated</p>
                  <p className="text-3xl font-orbitron font-bold text-foreground mt-2">
                    {reports.length}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-primary" />
              </div>
            </Card>

            <Card className="p-6 bg-card border-2 border-success/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-sans text-muted-foreground">Total Analyzed</p>
                  <p className="text-3xl font-orbitron font-bold text-foreground mt-2">
                    99,690
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-success" />
              </div>
            </Card>

            <Card className="p-6 bg-card border-2 border-warning/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-sans text-muted-foreground">Total Flagged</p>
                  <p className="text-3xl font-orbitron font-bold text-foreground mt-2">
                    6,738
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-warning" />
              </div>
            </Card>

            <Card className="p-6 bg-card border-2 border-destructive/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-sans text-muted-foreground">High-Risk</p>
                  <p className="text-3xl font-orbitron font-bold text-foreground mt-2">
                    23
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
            </Card>
          </div>

          {/* Reports List */}
          <div className="space-y-4">
            {reports.map((report) => (
              <Card
                key={report.id}
                className="p-6 bg-card border border-border hover:border-primary/50 transition-all duration-200"
              >
                <div className="flex flex-col md:flex-row items-start justify-between gap-6">
                  <div className="flex-1 space-y-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <FileText className="h-5 w-5 text-primary" />
                        <h3 className="text-xl font-orbitron font-bold text-foreground">
                          {report.title}
                        </h3>
                      </div>
                      <p className="text-sm font-sans text-muted-foreground">
                        {report.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 flex-wrap">
                      <Badge variant="outline">{report.type}</Badge>
                      <span className="text-xs text-muted-foreground">
                        Generated: {report.date}
                      </span>
                      <Badge variant="outline" className="text-success border-success">
                        {report.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      {Object.entries(report.metrics).map(([key, value]) => (
                        <div
                          key={key}
                          className="p-3 bg-secondary/30 rounded-lg border border-border"
                        >
                          <p className="text-xs text-muted-foreground font-sans mb-1">
                            {key.replace(/([A-Z])/g, " $1").trim()}
                          </p>
                          <p className="text-lg font-orbitron font-bold text-foreground">
                            {value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col gap-2 self-end md:self-start">
                    <Button variant="outline" size="sm" onClick={() => handleDownloadCSV(report)}>
                      <Download className="h-4 w-4 mr-2" />
                      CSV
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDownloadJSON(report)}>
                      <Download className="h-4 w-4 mr-2" />
                      JSON
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedReport(report)}>
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>

      {/* Report Preview Modal */}
      <Dialog open={!!selectedReport} onOpenChange={(open) => !open && setSelectedReport(null)}>
        <DialogContent className="max-w-md bg-card border-2 border-primary/30">
          <DialogHeader>
            <DialogTitle className="text-xl font-orbitron text-foreground">
              {selectedReport?.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Generated on {selectedReport?.date} • {selectedReport?.type} Report
            </DialogDescription>
          </DialogHeader>

          {selectedReport && (
            <div className="space-y-4 pt-2">
              <p className="text-sm text-foreground">{selectedReport.description}</p>
              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-3">
                <h4 className="text-xs font-bold text-foreground uppercase">Metrics Breakdown</h4>
                {Object.entries(selectedReport.metrics).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{k.replace(/([A-Z])/g, " $1")}:</span>
                    <span className="font-bold text-primary">{v}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" size="sm" onClick={() => handleDownloadCSV(selectedReport)}>
                  Download CSV
                </Button>
                <Button size="sm" onClick={() => handleDownloadJSON(selectedReport)}>
                  Download JSON
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Reports;
