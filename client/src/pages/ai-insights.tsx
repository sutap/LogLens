import { useQuery, useMutation } from "@tanstack/react-query";
import { Sparkles, RefreshCw, Lightbulb, TrendingUp, AlertTriangle, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AiInsight {
  id: number;
  category: string;
  title: string;
  summary: string;
  details: any;
  generatedAt: string;
}

function getCategoryIcon(category: string) {
  switch (category) {
    case "trend": return TrendingUp;
    case "anomaly": return AlertTriangle;
    case "customer": return Users;
    default: return Lightbulb;
  }
}

function getCategoryColor(category: string) {
  switch (category) {
    case "trend": return "text-chart-1";
    case "anomaly": return "text-chart-5";
    case "customer": return "text-chart-2";
    default: return "text-chart-4";
  }
}

export default function AiInsightsPage() {
  const { toast } = useToast();

  const { data: insights, isLoading } = useQuery<AiInsight[]>({
    queryKey: ["/api/ai-insights"],
    refetchInterval: 30000,
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/ai-insights/generate");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-insights"] });
      toast({ title: "New insights generated", description: "AI has analyzed the latest data." });
    },
    onError: () => {
      toast({ title: "Failed to generate insights", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-4 overflow-auto h-full">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <Skeleton className="h-6 w-48 mb-1" />
            <Skeleton className="h-3 w-72" />
          </div>
          <Skeleton className="h-9 w-40" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-5 w-48 mb-2" />
              <Skeleton className="h-16 w-full" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 overflow-auto h-full">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-lg font-semibold flex items-center gap-2" data-testid="text-ai-insights-title">
            <Sparkles className="w-5 h-5 text-primary" />
            AI-Powered Insights
          </h1>
          <p className="text-xs text-muted-foreground">Machine learning analysis of your log data</p>
        </div>
        <Button
          onClick={() => generateMutation.mutate()}
          disabled={generateMutation.isPending}
          data-testid="button-generate-insights"
        >
          {generateMutation.isPending ? (
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4 mr-2" />
          )}
          Generate New Insights
        </Button>
      </div>

      {(!insights || insights.length === 0) ? (
        <Card className="p-8 text-center">
          <Sparkles className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-sm font-medium mb-1">No insights generated yet</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Click "Generate New Insights" to have AI analyze your log data
          </p>
          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
            data-testid="button-generate-insights-empty"
          >
            Generate Insights
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {insights.map((insight) => {
            const Icon = getCategoryIcon(insight.category);
            const colorClass = getCategoryColor(insight.category);
            return (
              <Card key={insight.id} className="p-4" data-testid={`card-insight-${insight.id}`}>
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 shrink-0 ${colorClass}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant="outline" className="text-xs capitalize">
                        {insight.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(insight.generatedAt).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="text-sm font-medium mb-1">{insight.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{insight.summary}</p>
                    {insight.details && typeof insight.details === "object" && (
                      <div className="mt-2 p-2 bg-muted/30 rounded-md">
                        {Object.entries(insight.details).map(([key, value]) => (
                          <p key={key} className="text-xs text-muted-foreground">
                            <span className="font-medium text-foreground capitalize">
                              {key.replace(/_/g, " ")}:
                            </span>{" "}
                            {String(value)}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
