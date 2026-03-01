import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Scissors, Copy, Check, ArrowRight, Link2, BarChart3, Shield, Zap, Globe, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [url, setUrl] = useState("");
  const [shortenedUrl, setShortenedUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleShorten = async () => {
    if (!url.trim()) return;
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setShortenedUrl(`cutitdown.io/${Math.random().toString(36).slice(2, 8)}`);
    setIsLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://${shortenedUrl}`);
    setCopied(true);
    toast({ title: "Copied!", description: "Short URL copied to clipboard." });
    setTimeout(() => setCopied(false), 2000);
  };

  const features = [
    { icon: Link2, title: "Instant Shortening", desc: "Shorten any URL in milliseconds with a single click.", gradient: "from-primary/20 to-primary/5" },
    { icon: BarChart3, title: "Click Analytics", desc: "Track clicks, referrers, and devices in real-time.", gradient: "from-success/20 to-success/5" },
    { icon: Shield, title: "Secure & Reliable", desc: "Enterprise-grade infrastructure with 99.9% uptime.", gradient: "from-accent/20 to-accent/5" },
  ];

  const stats = [
    { value: "10M+", label: "Links Shortened", icon: Zap },
    { value: "150+", label: "Countries", icon: Globe },
    { value: "50K+", label: "Active Users", icon: Users },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 bg-grid bg-grid-fade pointer-events-none" />

      {/* Animated gradient orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="absolute top-3/4 left-1/4 w-[400px] h-[400px] rounded-full bg-primary/3 blur-[100px] pointer-events-none" />

      {/* Hero */}
      <section className="relative pt-36 pb-24 px-4">
        <div className="container mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary mb-8 backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span className="font-mono text-xs tracking-wide">Free URL Shortener — No signup required</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold font-heading tracking-tight mb-6 leading-[1.1]">
              Long URLs?{" "}
              <span className="relative">
                <span className="text-primary glow-text">Cut it down.</span>
                <motion.span
                  className="absolute -bottom-2 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-primary to-transparent"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                />
              </span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-14 leading-relaxed">
              Transform unwieldy links into clean, trackable short URLs.
              Monitor performance with built-in analytics.
            </p>
          </motion.div>

          {/* URL Input */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="relative"
          >
            <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
              <div className="relative flex-1 group">
                <div className="absolute -inset-[1px] rounded-xl bg-gradient-to-r from-primary/30 via-transparent to-primary/30 opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 blur-sm" />
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste your long URL here..."
                  className="relative h-14 bg-card border-border/50 text-foreground placeholder:text-muted-foreground font-mono text-sm pr-4 pl-4 rounded-xl focus-visible:ring-primary/50 focus-visible:border-primary/50"
                  onKeyDown={(e) => e.key === "Enter" && handleShorten()}
                />
              </div>
              <Button
                onClick={handleShorten}
                disabled={isLoading || !url.trim()}
                size="lg"
                className="h-14 px-8 rounded-xl glow-cyan text-base font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:glow-none"
              >
                {isLoading ? (
                  <div className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                ) : (
                  <>
                    <Scissors className="h-5 w-5 mr-2" />
                    Shorten
                  </>
                )}
              </Button>
            </div>

            {/* Result */}
            <AnimatePresence>
              {shortenedUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="mt-6 max-w-2xl mx-auto"
                >
                  <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10 p-4 backdrop-blur-sm">
                    <div className="flex-1 text-left">
                      <p className="text-xs text-muted-foreground mb-1 font-mono">Your shortened URL</p>
                      <p className="text-primary font-mono font-semibold text-lg glow-text">{shortenedUrl}</p>
                    </div>
                    <Button
                      onClick={handleCopy}
                      variant="secondary"
                      size="sm"
                      className="shrink-0 gap-2 rounded-lg"
                    >
                      {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative py-12 px-4">
        <div className="container mx-auto max-w-3xl">
          <div className="grid grid-cols-3 gap-4">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="text-center py-6"
              >
                <stat.icon className="h-5 w-5 text-primary mx-auto mb-2 opacity-60" />
                <p className="text-2xl sm:text-3xl font-bold font-heading text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground font-mono mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold font-heading mb-3">Why CutItDown?</h2>
            <p className="text-muted-foreground">Everything you need to manage your links, nothing you don't.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 + i * 0.1 }}
                className="group relative rounded-2xl border border-border/40 bg-card/40 p-7 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:bg-card/70 hover:shadow-[0_0_30px_hsl(185_80%_55%/0.08)]"
              >
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                <div className="relative">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary mb-5 transition-all duration-300 group-hover:glow-cyan group-hover:scale-110">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading font-semibold text-foreground mb-2 text-lg">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="relative rounded-2xl border border-border/30 bg-gradient-to-b from-card/80 to-card/40 p-12 backdrop-blur-sm overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold font-heading mb-4">Ready to track your links?</h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">Create a free account and get full analytics on every link you shorten.</p>
              <Button size="lg" className="glow-cyan text-base font-semibold gap-2 rounded-xl h-12 px-8 hover:scale-[1.02] active:scale-[0.98] transition-transform">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Index;
