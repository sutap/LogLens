import { useQuery } from "@tanstack/react-query";
import { Activity, AlertTriangle, Clock, Server, Zap, CheckCircle, XCircle, BarChart3 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/stat-card";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Area, AreaChart, PieChart, Pie, Cell,
} from "recharts";

const CHART_COLORS = [
  "hsl(210, 85%, 45%)",
  "hsl(185, 75%, 38%)",
  "hsl(280, 65%, 45%)",
  "hsl(35, 85%, 48%)",
  "hsl(340, 75%, 42%)",
];

interface DiagnosticStats {
  totalLogs: number;
  errorRate: number;
  avgResponseTime: number;
  uptime: number;
  logsByLevel: Array<{ level: string; count: number }>;
  logsBySource: Array<{ source: string; count: number }>;
  errorRateOverTime: Array<{ time: string; errors: number; total: number }>;
  responseTimeOverTime: Array<{ time: string; avgMs: number }>;
  recentAlerts: Array<{
    id: number;
    severity: string;
    source: string;
    message: string;
    timestamp: string;
    resolved: boolean;
  }>;
  ingestionRate: number;
  systemHealth: "healthy" | "degraded" | "critical";
}

function CustomTooltipContent({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-popover-border rounded-md p-2 shadow-md">
      <p className="text-xs font-medium text-popover-foreground mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-xs text-muted-foreground">
          <span style={{ color: entry.color }}>{entry.name}: </span>
          {entry.value?.toLocaleString()}
          {entry.name?.toLowerCase().includes("time") ? "ms" : ""}
        </p>
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return (
    <Card className="p-4">
      <Skeleton className="h-4 w-32 mb-4" />
      <Skeleton className="h-[250px] w-full rounded-md" />
    </Card>
  );
}

function getSeverityColor(severity: string) {
  switch (severity.toLowerCase()) {
    case "critical": return "text-red-500";
    case "high": return "text-orange-500";
    case "medium": return "text-yellow-500";
    default: return "text-muted-foreground";
  }
}

function getHealthBadge(health: string) {
  switch (health) {
    case "healthy":
      return <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500">Healthy</Badge>;
    case "degraded":
      return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-500">Degraded</Badge>;
    case "critical":
      return <Badge variant="secondary" className="bg-red-500/10 text-red-500">Critical</Badge>;
    default:
      return <Badge variant="secondary">Unknown</Badge>;
  }
}

export default function Diagnostics() {
  const { data: stats, isLoading } = useQuery<DiagnosticStats>({
    queryKey: ["/api/stats/diagnostics"],
    refetchInterval: 5000,
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-4 overflow-auto h-full">
        <div>
          <Skeleton className="h-6 w-48 mb-1" />
          <Skeleton className="h-3 w-72" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <StatCard key={i} title="" value="" icon={Activity} isLoading />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => <ChartSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="p-4 space-y-4 overflow-auto h-full">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-lg font-semibold" data-testid="text-diagnostics-title">Tool Diagnostics</h1>
          <p className="text-xs text-muted-foreground">System health and performance monitoring</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap" data-testid="status-system-health">
          <span className="text-xs text-muted-foreground">System Status:</span>
          {getHealthBadge(stats.systemHealth)}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Log Entries"
          value={stats.totalLogs.toLocaleString()}
          icon={BarChart3}
          subtitle={`${stats.ingestionRate} logs/min`}
          testId="stat-total-logs"
        />
        <StatCard
          title="Error Rate"
          value={`${stats.errorRate.toFixed(1)}%`}
          icon={AlertTriangle}
          trend={{ value: stats.errorRate > 5 ? 2 : -3, label: "vs last hour" }}
          testId="stat-error-rate"
        />
        <StatCard
          title="Avg Response Time"
          value={`${stats.avgResponseTime}ms`}
          icon={Clock}
          trend={{ value: -5, label: "vs last hour" }}
          testId="stat-avg-response"
        />
        <StatCard
          title="Uptime"
          value={`${stats.uptime}%`}
          icon={Zap}
          subtitle="Last 24 hours"
          testId="stat-uptime"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <Card className="p-4" data-testid="chart-error-rate">
          <h3 className="text-sm font-medium mb-3">Error Rate Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={stats.errorRateOverTime}>
              <defs>
                <linearGradient id="errorGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(340, 75%, 42%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(340, 75%, 42%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 5%, 20%)" strokeOpacity={0.3} />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }} />
              <Tooltip content={<CustomTooltipContent />} />
              <Area
                type="monotone"
                dataKey="errors"
                name="Errors"
                stroke="hsl(340, 75%, 42%)"
                fill="url(#errorGrad)"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="total"
                name="Total Logs"
                stroke="hsl(210, 85%, 45%)"
                strokeWidth={1}
                dot={false}
                strokeDasharray="4 4"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-4" data-testid="chart-response-time">
          <h3 className="text-sm font-medium mb-3">Response Time Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={stats.responseTimeOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 5%, 20%)" strokeOpacity={0.3} />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }} tickFormatter={(v) => `${v}ms`} />
              <Tooltip content={<CustomTooltipContent />} />
              <Line
                type="monotone"
                dataKey="avgMs"
                name="Avg Response Time"
                stroke="hsl(185, 75%, 38%)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-4" data-testid="chart-logs-by-level">
          <h3 className="text-sm font-medium mb-3">Logs by Level</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.logsByLevel}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 5%, 20%)" strokeOpacity={0.3} />
              <XAxis dataKey="level" tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }} />
              <Tooltip content={<CustomTooltipContent />} />
              <Bar dataKey="count" name="Count" radius={[4, 4, 0, 0]}>
                {stats.logsByLevel.map((entry, index) => {
                  let color = "hsl(210, 85%, 45%)";
                  if (entry.level === "ERROR") color = "hsl(340, 75%, 42%)";
                  else if (entry.level === "WARN") color = "hsl(35, 85%, 48%)";
                  else if (entry.level === "DEBUG") color = "hsl(280, 65%, 45%)";
                  return <Cell key={index} fill={color} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-4" data-testid="chart-logs-by-source">
          <h3 className="text-sm font-medium mb-3">Logs by Source</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={stats.logsBySource}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                dataKey="count"
                nameKey="source"
                label={({ source, percent }) => `${source} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {stats.logsBySource.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(210, 6%, 14%)",
                  border: "1px solid hsl(210, 6%, 20%)",
                  borderRadius: "6px",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="p-4" data-testid="table-recent-alerts">
        <h3 className="text-sm font-medium mb-3">Recent Alerts</h3>
        <div className="space-y-2">
          {stats.recentAlerts.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4 text-center">No recent alerts</p>
          ) : (
            stats.recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 p-2 rounded-md bg-muted/30"
                data-testid={`alert-item-${alert.id}`}
              >
                {alert.resolved ? (
                  <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                ) : (
                  <XCircle className={`w-4 h-4 mt-0.5 shrink-0 ${getSeverityColor(alert.severity)}`} />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      {alert.source}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className={`text-xs ${getSeverityColor(alert.severity)}`}
                    >
                      {alert.severity}
                    </Badge>
                  </div>
                  <p className="text-xs mt-1 text-foreground">{alert.message}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(alert.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
