import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-background py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold text-foreground">FactSeeker</p>
          <p>Multi-agent, multimodal fact verification for real-time trust.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <Link to="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
          <Link to="/alerts" className="hover:text-foreground transition-colors">Alerts</Link>
          <Link to="/agents" className="hover:text-foreground transition-colors">Agents</Link>
          <Link to="/reports" className="hover:text-foreground transition-colors">Reports</Link>
          <Link to="/settings" className="hover:text-foreground transition-colors">Settings</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
