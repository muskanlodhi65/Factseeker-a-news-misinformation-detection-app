import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NavLink } from "./NavLink";
import { Link } from "react-router-dom";
import { ShieldCheck, Menu, X } from "lucide-react";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Alerts", to: "/alerts" },
  { label: "Agents", to: "/agents" },
  { label: "Reports", to: "/reports" },
  { label: "Settings", to: "/settings" },
];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm lg:pl-64">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="flex items-center gap-3 text-foreground">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold text-lg leading-none">FactSeeker</p>
            <p className="text-xs text-muted-foreground">Autonomous Fact Verification</p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="px-4 py-2 text-sm font-medium text-muted-foreground rounded-full transition-colors duration-200 hover:bg-accent/10 hover:text-foreground"
              activeClassName="bg-accent/20 text-foreground"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button asChild variant="hero" size="sm" className="hidden md:inline-flex">
            <Link to="/dashboard">Open Dashboard</Link>
          </Button>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-input bg-background text-foreground transition-colors hover:border-primary hover:text-primary lg:hidden"
            onClick={() => setMenuOpen((current) => !current)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-border bg-background/95 px-4 pb-4">
          <div className="flex flex-col gap-2 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="block rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-accent/10 hover:text-foreground"
                activeClassName="bg-accent/20 text-foreground"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
