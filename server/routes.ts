import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { seedDatabase } from "./seed";
import { startLogSimulator } from "./log-simulator";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await seedDatabase();
  startLogSimulator();

  app.get("/api/stats/customers", async (_req, res) => {
    try {
      const stats = await storage.getCustomerStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching customer stats:", error);
      res.status(500).json({ error: "Failed to fetch customer stats" });
    }
  });

  app.get("/api/stats/diagnostics", async (_req, res) => {
    try {
      const stats = await storage.getDiagnosticStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching diagnostic stats:", error);
      res.status(500).json({ error: "Failed to fetch diagnostic stats" });
    }
  });

  app.get("/api/ai-insights", async (_req, res) => {
    try {
      const insights = await storage.getAllAiInsights();
      res.json(insights);
    } catch (error) {
      console.error("Error fetching AI insights:", error);
      res.status(500).json({ error: "Failed to fetch AI insights" });
    }
  });

  app.post("/api/ai-insights/generate", async (_req, res) => {
    try {
      const customerStats = await storage.getCustomerStats();
      const diagnosticStats = await storage.getDiagnosticStats();

      const prompt = `You are an e-commerce analytics AI assistant. Analyze the following data and provide exactly 4 actionable insights.

Customer Data Summary:
- Total Customers: ${customerStats.totalCustomers}
- Total Orders: ${customerStats.totalPurchases}
- Total Revenue: $${customerStats.totalRevenue}
- Average Order Value: $${customerStats.avgOrderValue}
- Top Products: ${customerStats.topProducts.slice(0, 5).map((p: any) => `${p.name} (${p.count} sold)`).join(", ")}
- Category Revenue: ${customerStats.categoryBreakdown.map((c: any) => `${c.category}: $${Math.round(c.revenue)}`).join(", ")}
- Customer Segments: ${customerStats.customerSegments.map((s: any) => `${s.segment}: ${s.count}`).join(", ")}

System Diagnostics Summary:
- Total Logs: ${diagnosticStats.totalLogs}
- Error Rate: ${diagnosticStats.errorRate}%
- Avg Response Time: ${diagnosticStats.avgResponseTime}ms
- System Health: ${diagnosticStats.systemHealth}

Return your response as a JSON array with exactly 4 objects, each with:
- "category": one of "trend", "anomaly", "customer", "recommendation"
- "title": short title (max 10 words)
- "summary": 2-3 sentence insight
- "details": object with 2-3 key metrics supporting the insight

Return ONLY the JSON array, no other text.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5-nano",
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 8192,
      });

      const content = response.choices[0]?.message?.content || "[]";
      let insightsData: any[];
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        insightsData = JSON.parse(cleaned);
      } catch {
        insightsData = [
          {
            category: "trend",
            title: "Revenue growing steadily",
            summary: `Total revenue of $${customerStats.totalRevenue} across ${customerStats.totalPurchases} orders shows healthy growth.`,
            details: { avg_order_value: `$${customerStats.avgOrderValue}`, total_customers: customerStats.totalCustomers },
          },
          {
            category: "customer",
            title: "Diverse customer base detected",
            summary: `Customer demographics span multiple countries with ${customerStats.customerSegments.length} distinct segments.`,
            details: { segments: customerStats.customerSegments.length, top_segment: customerStats.customerSegments[0]?.segment || "N/A" },
          },
          {
            category: "anomaly",
            title: `System error rate at ${diagnosticStats.errorRate}%`,
            summary: `Error rate of ${diagnosticStats.errorRate}% detected across ${diagnosticStats.totalLogs} log entries. Average response time is ${diagnosticStats.avgResponseTime}ms.`,
            details: { error_rate: `${diagnosticStats.errorRate}%`, avg_response: `${diagnosticStats.avgResponseTime}ms` },
          },
          {
            category: "recommendation",
            title: "Focus on top-selling categories",
            summary: `The top product category generates the most revenue. Consider expanding inventory and marketing in these areas.`,
            details: { top_category: customerStats.categoryBreakdown[0]?.category || "N/A" },
          },
        ];
      }

      const savedInsights = [];
      for (const insight of insightsData) {
        const saved = await storage.createAiInsight({
          category: insight.category || "recommendation",
          title: insight.title || "Insight",
          summary: insight.summary || "",
          details: insight.details || {},
        });
        savedInsights.push(saved);
      }

      res.json(savedInsights);
    } catch (error) {
      console.error("Error generating AI insights:", error);
      res.status(500).json({ error: "Failed to generate AI insights" });
    }
  });

  return httpServer;
}
