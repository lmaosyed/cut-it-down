import { motion } from "framer-motion";
import { Link2, MousePointerClick, TrendingUp, Copy, Trash2, ExternalLink, Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Link } from "react-router-dom";

const mockLinks = [
  { id: "1", original: "https://example.com/very/long/url/that/needs/shortening", short: "cutitdown.io/abc123", clicks: 1247, created: "2026-02-28" },
  { id: "2", original: "https://docs.google.com/spreadsheets/d/1a2b3c4d5e6f", short: "cutitdown.io/xyz789", clicks: 893, created: "2026-02-27" },
  { id: "3", original: "https://github.com/user/repository/pull/42", short: "cutitdown.io/gh42pr", clicks: 456, created: "2026-02-25" },
  { id: "4", original: "https://stackoverflow.com/questions/12345678", short: "cutitdown.io/so1234", clicks: 231, created: "2026-02-24" },
  { id: "5", original: "https://medium.com/@author/article-title-here", short: "cutitdown.io/med567", clicks: 102, created: "2026-02-22" },
];

const stats = [
  { label: "Total Links", value: "127", icon: Link2, trend: "+12 this week" },
  { label: "Total Clicks", value: "24.8K", icon: MousePointerClick, trend: "+2.4K today" },
  { label: "Top Performer", value: "1,247", icon: TrendingUp, trend: "abc123" },
];

const Dashboard = () => {
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const filtered = mockLinks.filter(
    (l) => l.original.includes(search) || l.short.includes(search)
  );

  const handleCopy = (short: string) => {
    navigator.clipboard.writeText(`https://${short}`);
    toast({ title: "Copied!", description: "Short URL copied to clipboard." });
  };

  return (
    <div className="relative min-h-screen pt-24 pb-12 px-4">
      <div className="absolute inset-0 bg-grid bg-grid-fade pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/3 blur-[120px] pointer-events-none" />
      
      <div className="container mx-auto max-w-5xl relative">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold font-heading">Dashboard</h1>
              <p className="text-sm text-muted-foreground mt-1">Manage and monitor your shortened links</p>
            </div>
            <Link to="/">
              <Button className="glow-cyan gap-2 rounded-xl">
                <Plus className="h-4 w-4" />
                New Link
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="border-border/40 bg-card/60 backdrop-blur-sm hover:border-primary/20 transition-all duration-300 group">
                  <CardContent className="flex items-center gap-4 p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-all group-hover:glow-cyan group-hover:scale-105">
                      <stat.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">{stat.label}</p>
                      <p className="text-2xl font-bold font-heading mt-0.5">{stat.value}</p>
                      <p className="text-[11px] text-primary/70 font-mono mt-0.5">{stat.trend}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Search + Table */}
          <Card className="border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-0">
              <div className="flex items-center gap-3 p-5 border-b border-border/30">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search links..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 bg-secondary/30 border-border/30 font-mono text-sm rounded-lg"
                  />
                </div>
                <p className="text-xs text-muted-foreground font-mono">{filtered.length} links</p>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/30 hover:bg-transparent">
                      <TableHead className="text-muted-foreground font-mono text-[10px] uppercase tracking-widest">Original URL</TableHead>
                      <TableHead className="text-muted-foreground font-mono text-[10px] uppercase tracking-widest">Short URL</TableHead>
                      <TableHead className="text-muted-foreground font-mono text-[10px] uppercase tracking-widest text-right">Clicks</TableHead>
                      <TableHead className="text-muted-foreground font-mono text-[10px] uppercase tracking-widest">Created</TableHead>
                      <TableHead className="text-muted-foreground font-mono text-[10px] uppercase tracking-widest text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((link, i) => (
                      <motion.tr
                        key={link.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-border/20 hover:bg-primary/5 transition-colors group"
                      >
                        <TableCell className="font-mono text-sm max-w-[200px] truncate text-muted-foreground group-hover:text-foreground transition-colors">
                          {link.original}
                        </TableCell>
                        <TableCell>
                          <Link to={`/analytics/${link.id}`} className="text-primary font-mono text-sm hover:underline hover:glow-text transition-all">
                            {link.short}
                          </Link>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm font-semibold">{link.clicks.toLocaleString()}</TableCell>
                        <TableCell className="text-sm text-muted-foreground font-mono">{link.created}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-0.5 opacity-50 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg" onClick={() => handleCopy(link.short)}>
                              <Copy className="h-3.5 w-3.5" />
                            </Button>
                            <Link to={`/analytics/${link.id}`}>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg">
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
