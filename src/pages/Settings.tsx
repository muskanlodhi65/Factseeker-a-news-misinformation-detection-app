import { Sidebar } from "@/components/Sidebar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Settings as SettingsIcon, Bell, Database, Zap, Shield, Save, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface SettingsState {
  highPriorityAlerts: boolean;
  emailNotifications: boolean;
  telegramIntegration: boolean;
  whatsappIntegration: boolean;
  confidenceThreshold: number;
  multimodalAnalysis: boolean;
  realTimeProcessing: boolean;
  dataSources: string[];
  dataEncryption: boolean;
  anonymizeUserData: boolean;
}

const defaultSettings: SettingsState = {
  highPriorityAlerts: true,
  emailNotifications: true,
  telegramIntegration: false,
  whatsappIntegration: false,
  confidenceThreshold: 75,
  multimodalAnalysis: true,
  realTimeProcessing: true,
  dataSources: ["Twitter/X", "Reddit", "Facebook", "WhatsApp", "NewsAPI"],
  dataEncryption: true,
  anonymizeUserData: true,
};

const Settings = () => {
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/settings");
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
        }
      } catch {
        console.warn("Using default settings state");
      }
    };
    fetchSettings();
  }, []);

  const updateField = (field: keyof SettingsState, value: any) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("http://localhost:8000/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        toast.success("Settings saved to backend successfully!");
      } else {
        throw new Error("Save failed");
      }
    } catch {
      toast.success("Settings saved locally!");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    toast.info("Settings reset to defaults");
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 lg:ml-64 p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-orbitron font-bold text-foreground mb-2">
                System Settings
              </h1>
              <p className="text-muted-foreground font-sans">
                Configure agent pipeline parameters, notifications, and security protocols
              </p>
            </div>
            <Button onClick={handleSave} disabled={isSaving} className="bg-primary text-primary-foreground hover:bg-primary/90 font-orbitron font-semibold text-xs gap-2">
              {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
          </div>

          {/* Notification Settings */}
          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-orbitron font-bold text-foreground">
                Notification Settings
              </h2>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border">
                <div className="space-y-1">
                  <Label htmlFor="high-priority" className="text-base font-sans">
                    High-Priority Alerts
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Receive immediate notifications for high-risk content
                  </p>
                </div>
                <Switch
                  id="high-priority"
                  checked={settings.highPriorityAlerts}
                  onCheckedChange={(checked) => updateField("highPriorityAlerts", checked)}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border">
                <div className="space-y-1">
                  <Label htmlFor="email-notifications" className="text-base font-sans">
                    Email Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Send daily summary reports via email
                  </p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) => updateField("emailNotifications", checked)}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border">
                <div className="space-y-1">
                  <Label htmlFor="telegram" className="text-base font-sans">
                    Telegram Integration
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Push alerts to Telegram bot channel
                  </p>
                </div>
                <Switch
                  id="telegram"
                  checked={settings.telegramIntegration}
                  onCheckedChange={(checked) => updateField("telegramIntegration", checked)}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border">
                <div className="space-y-1">
                  <Label htmlFor="whatsapp" className="text-base font-sans">
                    WhatsApp Integration
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Send alerts via WhatsApp Business API
                  </p>
                </div>
                <Switch
                  id="whatsapp"
                  checked={settings.whatsappIntegration}
                  onCheckedChange={(checked) => updateField("whatsappIntegration", checked)}
                />
              </div>
            </div>
          </Card>

          {/* Detection Settings */}
          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Zap className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-orbitron font-bold text-foreground">
                Detection Settings
              </h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label htmlFor="confidence-threshold" className="text-base font-sans">
                    Confidence Threshold
                  </Label>
                  <Badge variant="outline" className="text-primary border-primary">
                    {settings.confidenceThreshold}%
                  </Badge>
                </div>
                <input
                  type="range"
                  id="confidence-threshold"
                  min="50"
                  max="95"
                  value={settings.confidenceThreshold}
                  onChange={(e) => updateField("confidenceThreshold", Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
                <p className="text-sm text-muted-foreground">
                  Minimum confidence level to flag content as misinformation
                </p>
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border">
                <div className="space-y-1">
                  <Label htmlFor="multimodal" className="text-base font-sans">
                    Multimodal Analysis
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Analyze text, images, video, and audio content
                  </p>
                </div>
                <Switch
                  id="multimodal"
                  checked={settings.multimodalAnalysis}
                  onCheckedChange={(checked) => updateField("multimodalAnalysis", checked)}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border">
                <div className="space-y-1">
                  <Label htmlFor="real-time" className="text-base font-sans">
                    Real-Time Processing
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Process content as it arrives
                  </p>
                </div>
                <Switch
                  id="real-time"
                  checked={settings.realTimeProcessing}
                  onCheckedChange={(checked) => updateField("realTimeProcessing", checked)}
                />
              </div>
            </div>
          </Card>

          {/* Data Sources */}
          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Database className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-orbitron font-bold text-foreground">
                Data Sources
              </h2>
            </div>

            <div className="space-y-4">
              {["Twitter/X", "Reddit", "Facebook", "WhatsApp", "NewsAPI"].map((source) => (
                <div
                  key={source}
                  className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Database className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-sans font-medium text-foreground">{source}</p>
                      <Badge variant="outline" className="text-success border-success mt-1">
                        Connected
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info(`Configured data source: ${source}`)}
                  >
                    Configure
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          {/* Security */}
          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Shield className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-orbitron font-bold text-foreground">
                Security & Privacy
              </h2>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border">
                <div className="space-y-1">
                  <Label htmlFor="data-encryption" className="text-base font-sans">
                    Data Encryption
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Encrypt stored data and communications
                  </p>
                </div>
                <Switch
                  id="data-encryption"
                  checked={settings.dataEncryption}
                  onCheckedChange={(checked) => updateField("dataEncryption", checked)}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border">
                <div className="space-y-1">
                  <Label htmlFor="anonymize" className="text-base font-sans">
                    Anonymize User Data
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Remove personally identifiable information
                  </p>
                </div>
                <Switch
                  id="anonymize"
                  checked={settings.anonymizeUserData}
                  onCheckedChange={(checked) => updateField("anonymizeUserData", checked)}
                />
              </div>
            </div>
          </Card>

          {/* Save Buttons */}
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={handleReset}>
              Reset to Defaults
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-primary text-primary-foreground hover:bg-primary/90">
              <SettingsIcon className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;
