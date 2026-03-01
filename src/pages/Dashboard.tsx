import { motion } from "framer-motion";
import { Link2, MousePointerClick, TrendingUp, Copy, Trash2, ExternalLink, Search } from "lucide-react";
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
  { label: "Total Links", value: "127", icon: Link2, color: "text-primary" },
  { label: "Total Clicks", value: "24.8K", icon: MousePointerClick, color: "text-primary" },
  { label: "Top Performer", value: "1,247", icon: TrendingUp, color: "text-success" },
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
      <div className="container mx-auto max-w-5xl relative">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl font-bold font-heading mb-8">Dashboard</h1>

          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                  <CardContent className="flex items-center gap-4 p-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                      <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <p className="text-2xl font-bold font-heading">{stat.value}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Search + Table */}
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-5">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search links..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 bg-secondary/50 border-border/50 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-border/50 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50 hover:bg-transparent">
                      <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Original URL</TableHead>
                      <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Short URL</TableHead>
                      <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-wider text-right">Clicks</TableHead>
                      <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Created</TableHead>
                      <TableHead className="text-muted-foreground font-mono text-xs uppercase tracking-wider text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((link) => (
                      <TableRow key={link.id} className="border-border/30 hover:bg-secondary/30">
                        <TableCell className="font-mono text-sm max-w-[200px] truncate text-muted-foreground">
                          {link.original}
                        </TableCell>
                        <TableCell>
                          <Link to={`/analytics/${link.id}`} className="text-primary font-mono text-sm hover:underline">
                            {link.short}
                          </Link>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm font-semibold">{link.clicks.toLocaleString()}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{link.created}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleCopy(link.short)}>
                              <Copy className="h-3.5 w-3.5" />
                            </Button>
                            <Link to={`/analytics/${link.id}`}>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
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
