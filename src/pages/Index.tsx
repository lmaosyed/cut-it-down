import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Scissors, Copy, Check, ArrowRight, Link2, BarChart3, Shield } from "lucide-react";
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
    // Simulated shortening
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
    { icon: Link2, title: "Instant Shortening", desc: "Shorten any URL in milliseconds with a single click." },
    { icon: BarChart3, title: "Click Analytics", desc: "Track clicks, referrers, and devices in real-time." },
    { icon: Shield, title: "Secure & Reliable", desc: "Enterprise-grade infrastructure with 99.9% uptime." },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 bg-grid bg-grid-fade pointer-events-none" />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-sm text-primary mb-8">
              <Scissors className="h-3.5 w-3.5" />
              <span className="font-mono">Free URL Shortener</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold font-heading tracking-tight mb-6">
              Long URLs?{" "}
              <span className="text-primary glow-text">Cut it down.</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-12">
              Transform unwieldy links into clean, trackable short URLs. 
              Monitor performance with built-in analytics.
            </p>
          </motion.div>

          {/* URL Input */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
              <div className="relative flex-1">
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste your long URL here..."
                  className="h-14 bg-card border-border/50 text-foreground placeholder:text-muted-foreground font-mono text-sm pr-4 pl-4 rounded-xl focus-visible:ring-primary/50 focus-visible:border-primary/50"
                  onKeyDown={(e) => e.key === "Enter" && handleShorten()}
                />
              </div>
              <Button
                onClick={handleShorten}
                disabled={isLoading || !url.trim()}
                size="lg"
                className="h-14 px-8 rounded-xl glow-cyan text-base font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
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
                  <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
                    <div className="flex-1 text-left">
                      <p className="text-xs text-muted-foreground mb-1">Your shortened URL</p>
                      <p className="text-primary font-mono font-semibold text-lg">{shortenedUrl}</p>
                    </div>
                    <Button
                      onClick={handleCopy}
                      variant="secondary"
                      size="sm"
                      className="shrink-0 gap-2"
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

      {/* Features */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                className="group rounded-xl border border-border/50 bg-card/50 p-6 backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-card"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4 transition-all group-hover:glow-cyan">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="rounded-2xl border border-border/50 bg-card/50 p-10 backdrop-blur-sm"
          >
            <h2 className="text-3xl font-bold font-heading mb-4">Ready to track your links?</h2>
            <p className="text-muted-foreground mb-6">Create a free account and get full analytics on every link.</p>
            <Button size="lg" className="glow-cyan text-base font-semibold gap-2">
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Index;
