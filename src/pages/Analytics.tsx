import { motion } from "framer-motion";
import { ArrowLeft, MousePointerClick, Globe, Smartphone, Monitor, Copy } from "lucide-react";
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
      <div className="container mx-auto max-w-5xl relative">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold font-heading">Link Analytics</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-primary font-mono text-sm">{shortUrl}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-primary" onClick={handleCopy}>
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>
            <Card className="border-border/50 bg-card/80 px-5 py-3">
              <div className="flex items-center gap-3">
                <MousePointerClick className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Total Clicks</p>
                  <p className="text-xl font-bold font-heading">1,247</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Click chart */}
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm mb-6">
            <CardHeader>
              <CardTitle className="text-lg font-heading">Clicks Over Time</CardTitle>
            </CardHeader>
            <CardContent>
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
                      tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 12, fontFamily: "JetBrains Mono" }}
                      axisLine={{ stroke: "hsl(220, 16%, 18%)" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 12, fontFamily: "JetBrains Mono" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(220, 18%, 10%)",
                        border: "1px solid hsl(220, 16%, 18%)",
                        borderRadius: "8px",
                        fontFamily: "JetBrains Mono",
                        fontSize: 12,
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
            <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-heading">Referrers</CardTitle>
              </CardHeader>
              <CardContent>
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
                          border: "1px solid hsl(220, 16%, 18%)",
                          borderRadius: "8px",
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
                      <span className="text-muted-foreground">{item.name}</span>
                      <span className="font-mono font-semibold">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-heading">Devices</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-5">
                  {deviceData.map((device) => (
                    <div key={device.name} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <device.icon className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{device.name}</span>
                        </div>
                        <span className="font-mono text-sm font-semibold text-primary">{device.value}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${device.value}%` }}
                          transition={{ duration: 0.8, delay: 0.3 }}
                          className="h-full rounded-full bg-primary"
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
