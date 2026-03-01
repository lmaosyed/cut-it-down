import { motion } from "framer-motion";
import { ArrowLeft, MousePointerClick, Globe, Smartphone, Monitor, Copy, Calendar, TrendingUp } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const clickData = [
  { date: "Feb 22", clicks: 45 },
  { date: "Feb 23", clicks: 78 },
  { date: "Feb 24", clicks: 123 },
  { date: "Feb 25", clicks: 98 },
  { date: "Feb 26", clicks: 210 },
  { date: "Feb 27", clicks: 187 },
  { date: "Feb 28", clicks: 256 },
  { date: "Mar 1", clicks: 312 },
];

const referrerData = [
  { name: "Direct", value: 40 },
  { name: "Twitter", value: 25 },
  { name: "Google", value: 20 },
  { name: "Other", value: 15 },
];

const deviceData = [
  { name: "Desktop", value: 55, icon: Monitor },
  { name: "Mobile", value: 38, icon: Smartphone },
  { name: "Other", value: 7, icon: Globe },
];

const COLORS = ["hsl(185, 80%, 55%)", "hsl(145, 70%, 50%)", "hsl(45, 80%, 55%)", "hsl(280, 60%, 55%)"];

const miniStats = [
  { label: "Total Clicks", value: "1,247", icon: MousePointerClick },
  { label: "This Week", value: "+312", icon: TrendingUp },
  { label: "Created", value: "Feb 22", icon: Calendar },
];

const Analytics = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const shortUrl = "cutitdown.io/abc123";

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://${shortUrl}`);
    toast({ title: "Copied!", description: "Short URL copied to clipboard." });
  };

  return (
    <div className="relative min-h-screen pt-24 pb-12 px-4">
      <div className="absolute inset-0 bg-grid bg-grid-fade pointer-events-none" />
      <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full bg-primary/3 blur-[120px] pointer-events-none" />
      
      <div className="container mx-auto max-w-5xl relative">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-xl">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold font-heading">Link Analytics</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-primary font-mono text-sm glow-text">{shortUrl}</span>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary rounded-lg" onClick={handleCopy}>
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Mini stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {miniStats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="border-border/40 bg-card/60 backdrop-blur-sm group hover:border-primary/20 transition-all">
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 group-hover:glow-cyan transition-all">
                      <stat.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">{stat.label}</p>
                      <p className="text-xl font-bold font-heading">{stat.value}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Click chart */}
          <Card className="border-border/40 bg-card/60 backdrop-blur-sm mb-6 overflow-hidden">
            <CardHeader className="border-b border-border/20">
              <CardTitle className="text-lg font-heading">Clicks Over Time</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={clickData}>
                    <defs>
                      <linearGradient id="clickGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(185, 80%, 55%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(185, 80%, 55%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="date"
                      tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 11, fontFamily: "JetBrains Mono" }}
                      axisLine={{ stroke: "hsl(220, 16%, 18%)" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 11, fontFamily: "JetBrains Mono" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(220, 18%, 10%)",
                        border: "1px solid hsl(220, 16%, 22%)",
                        borderRadius: "12px",
                        fontFamily: "JetBrains Mono",
                        fontSize: 12,
                        boxShadow: "0 0 20px hsl(185 80% 55% / 0.1)",
                      }}
                      labelStyle={{ color: "hsl(210, 20%, 92%)" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="clicks"
                      stroke="hsl(185, 80%, 55%)"
                      strokeWidth={2}
                      fill="url(#clickGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Referrers + Devices */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden">
              <CardHeader className="border-b border-border/20">
                <CardTitle className="text-lg font-heading">Referrers</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={referrerData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                        {referrerData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(220, 18%, 10%)",
                          border: "1px solid hsl(220, 16%, 22%)",
                          borderRadius: "12px",
                          fontFamily: "JetBrains Mono",
                          fontSize: 12,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-4 mt-4">
                  {referrerData.map((item, i) => (
                    <div key={item.name} className="flex items-center gap-2 text-sm">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                      <span className="text-muted-foreground text-xs">{item.name}</span>
                      <span className="font-mono font-semibold text-xs">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden">
              <CardHeader className="border-b border-border/20">
                <CardTitle className="text-lg font-heading">Devices</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-5">
                  {deviceData.map((device, i) => (
                    <div key={device.name} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <device.icon className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{device.name}</span>
                        </div>
                        <span className="font-mono text-sm font-semibold text-primary">{device.value}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary/50 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${device.value}%` }}
                          transition={{ duration: 0.8, delay: 0.3 + i * 0.1 }}
                          className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;
