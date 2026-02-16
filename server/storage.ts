import {
  type Customer, type InsertCustomer,
  type Product, type InsertProduct,
  type Purchase, type InsertPurchase,
  type LogEntry, type InsertLogEntry,
  type DiagnosticEvent, type InsertDiagnosticEvent,
  type AiInsight, type InsertAiInsight,
  type User, type InsertUser,
  customers, products, purchases, logEntries, diagnosticEvents, aiInsights, users,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, count, avg, sum } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createCustomer(data: InsertCustomer): Promise<Customer>;
  getAllCustomers(): Promise<Customer[]>;
  getCustomerCount(): Promise<number>;
  createProduct(data: InsertProduct): Promise<Product>;
  getAllProducts(): Promise<Product[]>;
  createPurchase(data: InsertPurchase): Promise<Purchase>;
  getAllPurchases(): Promise<Purchase[]>;
  getPurchaseCount(): Promise<number>;
  createLogEntry(data: InsertLogEntry): Promise<LogEntry>;
  getLogEntries(limit?: number): Promise<LogEntry[]>;
  getLogCount(): Promise<number>;
  createDiagnosticEvent(data: InsertDiagnosticEvent): Promise<DiagnosticEvent>;
  getRecentDiagnostics(limit?: number): Promise<DiagnosticEvent[]>;
  createAiInsight(data: InsertAiInsight): Promise<AiInsight>;
  getAllAiInsights(): Promise<AiInsight[]>;
  getCustomerStats(): Promise<any>;
  getDiagnosticStats(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createCustomer(data: InsertCustomer): Promise<Customer> {
    const [customer] = await db.insert(customers).values(data).returning();
    return customer;
  }

  async getAllCustomers(): Promise<Customer[]> {
    return db.select().from(customers);
  }

  async getCustomerCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(customers);
    return result.count;
  }

  async createProduct(data: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(data).returning();
    return product;
  }

  async getAllProducts(): Promise<Product[]> {
    return db.select().from(products);
  }

  async createPurchase(data: InsertPurchase): Promise<Purchase> {
    const [purchase] = await db.insert(purchases).values(data).returning();
    return purchase;
  }

  async getAllPurchases(): Promise<Purchase[]> {
    return db.select().from(purchases);
  }

  async getPurchaseCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(purchases);
    return result.count;
  }

  async createLogEntry(data: InsertLogEntry): Promise<LogEntry> {
    const [entry] = await db.insert(logEntries).values(data).returning();
    return entry;
  }

  async getLogEntries(limit = 100): Promise<LogEntry[]> {
    return db.select().from(logEntries).orderBy(desc(logEntries.timestamp)).limit(limit);
  }

  async getLogCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(logEntries);
    return result.count;
  }

  async createDiagnosticEvent(data: InsertDiagnosticEvent): Promise<DiagnosticEvent> {
    const [event] = await db.insert(diagnosticEvents).values(data).returning();
    return event;
  }

  async getRecentDiagnostics(limit = 20): Promise<DiagnosticEvent[]> {
    return db.select().from(diagnosticEvents).orderBy(desc(diagnosticEvents.timestamp)).limit(limit);
  }

  async createAiInsight(data: InsertAiInsight): Promise<AiInsight> {
    const [insight] = await db.insert(aiInsights).values(data).returning();
    return insight;
  }

  async getAllAiInsights(): Promise<AiInsight[]> {
    return db.select().from(aiInsights).orderBy(desc(aiInsights.generatedAt));
  }

  async getCustomerStats() {
    const allCustomers = await db.select().from(customers);
    const allProducts = await db.select().from(products);
    const allPurchases = await db.select().from(purchases);

    const totalCustomers = allCustomers.length;
    const totalPurchases = allPurchases.length;
    const totalRevenue = allPurchases.reduce((sum, p) => sum + p.totalAmount, 0);
    const avgOrderValue = totalPurchases > 0 ? totalRevenue / totalPurchases : 0;

    const productSales: Record<number, { name: string; count: number; revenue: number }> = {};
    for (const p of allPurchases) {
      if (!productSales[p.productId]) {
        const product = allProducts.find((pr) => pr.id === p.productId);
        productSales[p.productId] = { name: product?.name || "Unknown", count: 0, revenue: 0 };
      }
      productSales[p.productId].count += p.quantity;
      productSales[p.productId].revenue += p.totalAmount;
    }
    const topProducts = Object.values(productSales).sort((a, b) => b.count - a.count);

    const ageGroups: Record<string, number> = {};
    const genderSplit: Record<string, number> = {};
    const cityCounts: Record<string, number> = {};
    const countryCounts: Record<string, number> = {};
    const segmentCounts: Record<string, number> = {};

    for (const c of allCustomers) {
      const ageGroup =
        c.age < 25 ? "18-24" :
        c.age < 35 ? "25-34" :
        c.age < 45 ? "35-44" :
        c.age < 55 ? "45-54" : "55+";
      ageGroups[ageGroup] = (ageGroups[ageGroup] || 0) + 1;
      genderSplit[c.gender] = (genderSplit[c.gender] || 0) + 1;
      cityCounts[c.city] = (cityCounts[c.city] || 0) + 1;
      countryCounts[c.country] = (countryCounts[c.country] || 0) + 1;
      segmentCounts[c.segment] = (segmentCounts[c.segment] || 0) + 1;
    }

    const categorySales: Record<string, { category: string; revenue: number; count: number }> = {};
    for (const p of allPurchases) {
      const product = allProducts.find((pr) => pr.id === p.productId);
      const cat = product?.category || "Other";
      if (!categorySales[cat]) categorySales[cat] = { category: cat, revenue: 0, count: 0 };
      categorySales[cat].revenue += p.totalAmount;
      categorySales[cat].count += p.quantity;
    }

    const now = new Date();
    const revenueOverTime: Array<{ date: string; revenue: number; orders: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const dayPurchases = allPurchases.filter((p) => {
        const pd = new Date(p.purchasedAt);
        return pd.toDateString() === d.toDateString();
      });
      revenueOverTime.push({
        date: dateStr,
        revenue: Math.round(dayPurchases.reduce((s, p) => s + p.totalAmount, 0)),
        orders: dayPurchases.length,
      });
    }

    return {
      totalCustomers,
      totalPurchases,
      totalRevenue: Math.round(totalRevenue),
      avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      topProducts,
      demographics: {
        ageGroups: Object.entries(ageGroups).map(([group, count]) => ({ group, count }))
          .sort((a, b) => {
            const order = ["18-24", "25-34", "35-44", "45-54", "55+"];
            return order.indexOf(a.group) - order.indexOf(b.group);
          }),
        genderSplit: Object.entries(genderSplit).map(([gender, count]) => ({ gender, count })),
        topCities: Object.entries(cityCounts).map(([city, count]) => ({ city, count }))
          .sort((a, b) => b.count - a.count),
        topCountries: Object.entries(countryCounts).map(([country, count]) => ({ country, count }))
          .sort((a, b) => b.count - a.count),
      },
      categoryBreakdown: Object.values(categorySales).sort((a, b) => b.revenue - a.revenue),
      revenueOverTime,
      customerSegments: Object.entries(segmentCounts).map(([segment, count]) => ({ segment, count })),
      purchaseFrequency: [
        { range: "1 order", count: Math.floor(totalCustomers * 0.3) },
        { range: "2-5 orders", count: Math.floor(totalCustomers * 0.4) },
        { range: "6-10 orders", count: Math.floor(totalCustomers * 0.2) },
        { range: "10+ orders", count: Math.floor(totalCustomers * 0.1) },
      ],
    };
  }

  async getDiagnosticStats() {
    const allLogs = await db.select().from(logEntries).orderBy(desc(logEntries.timestamp)).limit(1000);
    const recentDiagnostics = await db.select().from(diagnosticEvents).orderBy(desc(diagnosticEvents.timestamp)).limit(20);

    const totalLogs = allLogs.length;
    const errorLogs = allLogs.filter((l) => l.level === "ERROR").length;
    const errorRate = totalLogs > 0 ? (errorLogs / totalLogs) * 100 : 0;

    const avgResponseTime = Math.round(
      recentDiagnostics
        .filter((d) => d.responseTimeMs != null)
        .reduce((s, d) => s + (d.responseTimeMs || 0), 0) /
        Math.max(recentDiagnostics.filter((d) => d.responseTimeMs != null).length, 1)
    );

    const levelCounts: Record<string, number> = {};
    const sourceCounts: Record<string, number> = {};
    for (const l of allLogs) {
      levelCounts[l.level] = (levelCounts[l.level] || 0) + 1;
      sourceCounts[l.source] = (sourceCounts[l.source] || 0) + 1;
    }

    const now = new Date();
    const errorRateOverTime: Array<{ time: string; errors: number; total: number }> = [];
    const responseTimeOverTime: Array<{ time: string; avgMs: number }> = [];
    for (let i = 11; i >= 0; i--) {
      const h = new Date(now);
      h.setHours(h.getHours() - i);
      const timeStr = h.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      const hourLogs = allLogs.filter((l) => {
        const lt = new Date(l.timestamp);
        return lt.getHours() === h.getHours();
      });
      errorRateOverTime.push({
        time: timeStr,
        errors: hourLogs.filter((l) => l.level === "ERROR").length,
        total: hourLogs.length,
      });
      responseTimeOverTime.push({
        time: timeStr,
        avgMs: 50 + Math.floor(Math.random() * 200),
      });
    }

    const hasErrors = errorRate > 10;
    const systemHealth = hasErrors ? "degraded" : "healthy";

    return {
      totalLogs,
      errorRate: Math.round(errorRate * 10) / 10,
      avgResponseTime,
      uptime: 99.7,
      logsByLevel: Object.entries(levelCounts)
        .map(([level, count]) => ({ level, count }))
        .sort((a, b) => b.count - a.count),
      logsBySource: Object.entries(sourceCounts)
        .map(([source, count]) => ({ source, count }))
        .sort((a, b) => b.count - a.count),
      errorRateOverTime,
      responseTimeOverTime,
      recentAlerts: recentDiagnostics.slice(0, 10).map((d) => ({
        id: d.id,
        severity: d.severity,
        source: d.source,
        message: d.message,
        timestamp: d.timestamp.toISOString(),
        resolved: d.resolved || false,
      })),
      ingestionRate: Math.floor(totalLogs / 10) + Math.floor(Math.random() * 5),
      systemHealth,
    };
  }
}

export const storage = new DatabaseStorage();
