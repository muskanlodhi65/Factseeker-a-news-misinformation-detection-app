import { Home, AlertTriangle, Bot, FileText, Settings, Shield } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Shield, label: "Dashboard", path: "/dashboard" },
  { icon: AlertTriangle, label: "Alerts", path: "/alerts" },
  { icon: Bot, label: "Agents", path: "/agents" },
  { icon: FileText, label: "Reports", path: "/reports" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export const Sidebar = () => {
  return (
    <aside className="hidden lg:flex w-64 h-screen bg-sidebar border-r border-sidebar-border flex-col fixed left-0 top-0">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-orbitron font-bold text-foreground">
            FactSeeker
          </h1>
        </div>
        <p className="text-xs text-muted-foreground mt-1 font-sans">
          AI-Powered Misinformation Detection
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
              "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
            activeClassName="bg-sidebar-accent text-primary font-medium glow-cyan"
          >
            <item.icon className="h-5 w-5" />
            <span className="font-sans">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="text-xs text-muted-foreground font-sans">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-2 w-2 bg-success rounded-full animate-pulse-glow" />
            <span>All Systems Operational</span>
          </div>
          <p>v1.0.0 • {new Date().getFullYear()}</p>
        </div>
      </div>
    </aside>
  );
};
