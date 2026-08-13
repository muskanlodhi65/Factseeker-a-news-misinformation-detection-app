import { Home, AlertTriangle, Bot, FileText, Settings, Shield, Activity } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home, label: "Home", path: "/", description: "Landing page" },
  { icon: Shield, label: "Dashboard", path: "/dashboard", description: "Overview & scanner" },
  { icon: AlertTriangle, label: "Alerts", path: "/alerts", description: "Active flags" },
  { icon: Bot, label: "Agents", path: "/agents", description: "AI agent status" },
  { icon: FileText, label: "Reports", path: "/reports", description: "Exported reports" },
  { icon: Settings, label: "Settings", path: "/settings", description: "Configuration" },
];

export const Sidebar = () => {
  return (
    <aside className="hidden lg:flex w-64 h-screen bg-sidebar border-r border-sidebar-border flex-col fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-orbitron font-bold text-foreground leading-none">
              FactSeeker
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              AI Misinformation Detection
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest px-3 mb-3">
          Navigation
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group",
              "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
            activeClassName="bg-primary/10 text-primary font-medium border border-primary/20"
          >
            <div className="p-1.5 rounded-lg bg-sidebar-accent/50 group-hover:bg-primary/10 transition-colors">
              <item.icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-xs text-muted-foreground truncate">{item.description}</p>
            </div>
          </NavLink>
        ))}
      </nav>

      {/* Footer status */}
      <div className="p-4 border-t border-sidebar-border space-y-3">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-success/10 border border-success/20">
          <Activity className="h-4 w-4 text-success" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-success">All Systems Operational</p>
            <p className="text-xs text-muted-foreground">4 agents active</p>
          </div>
          <div className="h-2 w-2 bg-success rounded-full animate-pulse-glow flex-shrink-0" />
        </div>
        <p className="text-xs text-muted-foreground text-center">
          v1.0.0 &nbsp;•&nbsp; {new Date().getFullYear()} FactSeeker
        </p>
      </div>
    </aside>
  );
};
