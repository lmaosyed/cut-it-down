import { Link } from "react-router-dom";
import { Scissors, Github, Twitter, Zap } from "lucide-react";

const Footer = () => (
  <footer className="relative border-t border-border/30 bg-card/30 backdrop-blur-sm">
    <div className="container mx-auto max-w-5xl px-4 py-12">
      <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
        {/* Brand */}
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Scissors className="h-4 w-4 text-primary" />
            </div>
            <span className="text-lg font-bold font-heading">
              Cut<span className="text-primary">It</span>Down
            </span>
          </Link>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Transform long URLs into clean, trackable links. Built for developers & teams.
          </p>
        </div>

        {/* Product */}
        <div className="space-y-3">
          <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground">Product</h4>
          <div className="flex flex-col gap-2">
            <Link to="/" className="text-sm text-foreground/70 hover:text-primary transition-colors">URL Shortener</Link>
            <Link to="/dashboard" className="text-sm text-foreground/70 hover:text-primary transition-colors">Dashboard</Link>
            <span className="text-sm text-foreground/70 flex items-center gap-1">
              API <span className="text-[10px] font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">soon</span>
            </span>
          </div>
        </div>

        {/* Company */}
        <div className="space-y-3">
          <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground">Company</h4>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-foreground/70">About</span>
            <span className="text-sm text-foreground/70">Privacy Policy</span>
            <span className="text-sm text-foreground/70">Terms of Service</span>
          </div>
        </div>

        {/* Connect */}
        <div className="space-y-3">
          <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground">Connect</h4>
          <div className="flex gap-3">
            <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary/50 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all">
              <Github className="h-4 w-4" />
            </a>
            <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary/50 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all">
              <Twitter className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/30 pt-6">
        <p className="text-xs text-muted-foreground font-mono">
          © 2026 CutItDown. All rights reserved.
        </p>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Zap className="h-3 w-3 text-primary" />
          <span>Built with speed in mind</span>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
