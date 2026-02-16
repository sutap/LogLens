import { useQuery } from "@tanstack/react-query";
import { Users, ShoppingCart, DollarSign, TrendingUp, MapPin, Package } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/stat-card";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart, Legend,
} from "recharts";

const CHART_COLORS = [
  "hsl(210, 85%, 45%)",
  "hsl(185, 75%, 38%)",
  "hsl(280, 65%, 45%)",
  "hsl(35, 85%, 48%)",
  "hsl(340, 75%, 42%)",
  "hsl(150, 65%, 38%)",
  "hsl(20, 80%, 50%)",
  "hsl(260, 60%, 55%)",
];

interface CustomerStats {
  totalCustomers: number;
  totalPurchases: number;
  totalRevenue: number;
  avgOrderValue: number;
  topProducts: Array<{ name: string; count: number; revenue: number }>;
  demographics: {
    ageGroups: Array<{ group: string; count: number }>;
    genderSplit: Array<{ gender: string; count: number }>;
    topCities: Array<{ city: string; count: number }>;
    topCountries: Array<{ country: string; count: number }>;
  };
  categoryBreakdown: Array<{ category: string; revenue: number; count: number }>;
  revenueOverTime: Array<{ date: string; revenue: number; orders: number }>;
  customerSegments: Array<{ segment: string; count: number }>;
  purchaseFrequency: Array<{ range: string; count: number }>;
}

function ChartSkeleton() {
  return (
    <Card className="p-4">
      <Skeleton className="h-4 w-32 mb-4" />
      <Skeleton className="h-[250px] w-full rounded-md" />
    </Card>
  );
}

function CustomTooltipContent({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-popover-border rounded-md p-2 shadow-md">
      <p className="text-xs font-medium text-popover-foreground mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-xs text-muted-foreground">
          <span style={{ color: entry.color }}>{entry.name}: </span>
          {typeof entry.value === "number"
            ? entry.name?.toLowerCase().includes("revenue") || entry.name?.toLowerCase().includes("amount")
              ? `$${entry.value.toLocaleString()}`
              : entry.value.toLocaleString()
            : entry.value}
        </p>
      ))}
    </div>
  );
}

export default function CustomerInsights() {
  const { data: stats, isLoading } = useQuery<CustomerStats>({
    queryKey: ["/api/stats/customers"],
    refetchInterval: 10000,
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
            <StatCard key={i} title="" value="" icon={Users} isLoading />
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
      <div>
        <h1 className="text-lg font-semibold" data-testid="text-customer-insights-title">Customer Insights</h1>
        <p className="text-xs text-muted-foreground">Real-time analytics from Splunk log ingestion</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers.toLocaleString()}
          icon={Users}
          trend={{ value: 12, label: "vs last period" }}
          testId="stat-total-customers"
        />
        <StatCard
          title="Total Orders"
          value={stats.totalPurchases.toLocaleString()}
          icon={ShoppingCart}
          trend={{ value: 8, label: "vs last period" }}
          testId="stat-total-orders"
        />
        <StatCard
          title="Total Revenue"
          value={`$${stats.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          trend={{ value: 15, label: "vs last period" }}
          testId="stat-total-revenue"
        />
        <StatCard
          title="Avg Order Value"
          value={`$${stats.avgOrderValue.toFixed(2)}`}
          icon={TrendingUp}
          trend={{ value: 3, label: "vs last period" }}
          testId="stat-avg-order"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <Card className="p-4" data-testid="chart-revenue-over-time">
          <h3 className="text-sm font-medium mb-3">Revenue Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={stats.revenueOverTime}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(210, 85%, 45%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(210, 85%, 45%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 5%, 20%)" strokeOpacity={0.3} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltipContent />} />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="hsl(210, 85%, 45%)"
                fill="url(#revenueGrad)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-4" data-testid="chart-top-products">
          <h3 className="text-sm font-medium mb-3">Top Products by Sales</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.topProducts.slice(0, 8)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 5%, 20%)" strokeOpacity={0.3} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }} />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fontSize: 10, fill: "hsl(210, 5%, 50%)" }}
                width={100}
              />
              <Tooltip content={<CustomTooltipContent />} />
              <Bar dataKey="count" name="Units Sold" fill="hsl(185, 75%, 38%)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-4" data-testid="chart-category-breakdown">
          <h3 className="text-sm font-medium mb-3">Revenue by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={stats.categoryBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                dataKey="revenue"
                nameKey="category"
                label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {stats.categoryBreakdown.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => `$${value.toLocaleString()}`}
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

        <Card className="p-4" data-testid="chart-demographics">
          <h3 className="text-sm font-medium mb-3">Customer Demographics</h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground mb-2">Age Distribution</p>
              <div className="space-y-1">
                {stats.demographics.ageGroups.map((g) => {
                  const maxCount = Math.max(...stats.demographics.ageGroups.map((a) => a.count));
                  const pct = maxCount > 0 ? (g.count / maxCount) * 100 : 0;
                  return (
                    <div key={g.group} className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground w-12 shrink-0">{g.group}</span>
                      <div className="flex-1 bg-muted rounded-sm h-4 overflow-hidden">
                        <div
                          className="h-full bg-primary/70 rounded-sm transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium w-8 text-right shrink-0">{g.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">Gender Split</p>
              <div className="flex gap-2 flex-wrap">
                {stats.demographics.genderSplit.map((g, i) => (
                  <Badge key={g.gender} variant="secondary">
                    <span
                      className="w-2 h-2 rounded-full mr-1 shrink-0"
                      style={{ backgroundColor: CHART_COLORS[i] }}
                    />
                    {g.gender}: {g.count}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-4" data-testid="chart-top-cities">
          <h3 className="text-sm font-medium mb-3">Top Locations</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground mb-2">By City</p>
              <div className="flex flex-wrap gap-1">
                {stats.demographics.topCities.slice(0, 6).map((c) => (
                  <Badge key={c.city} variant="outline">
                    <MapPin className="w-3 h-3 mr-1 shrink-0" />
                    {c.city} ({c.count})
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">By Country</p>
              <div className="space-y-1">
                {stats.demographics.topCountries.slice(0, 5).map((c) => {
                  const maxCount = Math.max(...stats.demographics.topCountries.map((a) => a.count));
                  const pct = maxCount > 0 ? (c.count / maxCount) * 100 : 0;
                  return (
                    <div key={c.country} className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground w-16 shrink-0 truncate">{c.country}</span>
                      <div className="flex-1 bg-muted rounded-sm h-3 overflow-hidden">
                        <div
                          className="h-full bg-chart-2/70 rounded-sm transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium w-6 text-right shrink-0">{c.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-4" data-testid="chart-segments">
          <h3 className="text-sm font-medium mb-3">Customer Segments</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={stats.customerSegments}
                cx="50%"
                cy="50%"
                outerRadius={90}
                dataKey="count"
                nameKey="segment"
                label={({ segment, percent }) => `${segment} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {stats.customerSegments.map((_entry, index) => (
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
    </div>
  );
}
