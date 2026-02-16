import { db } from "./db";
import { customers, products, purchases, logEntries, diagnosticEvents } from "@shared/schema";
import { count } from "drizzle-orm";

const CUSTOMER_DATA = [
  { name: "Emily Johnson", email: "emily@example.com", age: 28, gender: "Female", city: "New York", country: "USA", segment: "Premium" },
  { name: "Marcus Chen", email: "marcus@example.com", age: 34, gender: "Male", city: "San Francisco", country: "USA", segment: "Regular" },
  { name: "Sofia Rodriguez", email: "sofia@example.com", age: 42, gender: "Female", city: "Madrid", country: "Spain", segment: "VIP" },
  { name: "James Wilson", email: "james@example.com", age: 55, gender: "Male", city: "London", country: "UK", segment: "Premium" },
  { name: "Aisha Patel", email: "aisha@example.com", age: 23, gender: "Female", city: "Mumbai", country: "India", segment: "New" },
  { name: "Lucas Meyer", email: "lucas@example.com", age: 31, gender: "Male", city: "Berlin", country: "Germany", segment: "Regular" },
  { name: "Yuki Tanaka", email: "yuki@example.com", age: 29, gender: "Female", city: "Tokyo", country: "Japan", segment: "Premium" },
  { name: "Omar Hassan", email: "omar@example.com", age: 38, gender: "Male", city: "Dubai", country: "UAE", segment: "VIP" },
  { name: "Clara Santos", email: "clara@example.com", age: 26, gender: "Female", city: "Sao Paulo", country: "Brazil", segment: "New" },
  { name: "David Kim", email: "david@example.com", age: 45, gender: "Male", city: "Seoul", country: "South Korea", segment: "Regular" },
  { name: "Priya Sharma", email: "priya@example.com", age: 33, gender: "Female", city: "Bangalore", country: "India", segment: "Premium" },
  { name: "Alex Thompson", email: "alex@example.com", age: 20, gender: "Non-binary", city: "Toronto", country: "Canada", segment: "New" },
  { name: "Marie Dubois", email: "marie@example.com", age: 47, gender: "Female", city: "Paris", country: "France", segment: "VIP" },
  { name: "Ryan O'Brien", email: "ryan@example.com", age: 36, gender: "Male", city: "Sydney", country: "Australia", segment: "Regular" },
  { name: "Fatima Al-Rashid", email: "fatima@example.com", age: 30, gender: "Female", city: "Cairo", country: "Egypt", segment: "New" },
];

const PRODUCT_DATA = [
  { name: "Wireless Earbuds Pro", category: "Electronics", price: 129.99, sku: "ELEC-001" },
  { name: "Smart Watch Series X", category: "Electronics", price: 299.99, sku: "ELEC-002" },
  { name: "Laptop Stand Ergonomic", category: "Accessories", price: 49.99, sku: "ACC-001" },
  { name: "Organic Cotton T-Shirt", category: "Clothing", price: 34.99, sku: "CLO-001" },
  { name: "Running Shoes Ultra", category: "Footwear", price: 159.99, sku: "FOOT-001" },
  { name: "Premium Coffee Beans 1kg", category: "Food & Beverage", price: 24.99, sku: "FB-001" },
  { name: "Bluetooth Speaker Mini", category: "Electronics", price: 79.99, sku: "ELEC-003" },
  { name: "Yoga Mat Premium", category: "Sports", price: 59.99, sku: "SPO-001" },
  { name: "Leather Wallet Classic", category: "Accessories", price: 89.99, sku: "ACC-002" },
  { name: "Plant-Based Protein Powder", category: "Food & Beverage", price: 39.99, sku: "FB-002" },
  { name: "Desk Lamp LED", category: "Home", price: 44.99, sku: "HOM-001" },
  { name: "Backpack Waterproof", category: "Accessories", price: 69.99, sku: "ACC-003" },
];

export async function seedDatabase() {
  try {
    const [customerCount] = await db.select({ count: count() }).from(customers);
    if (customerCount.count > 0) {
      console.log("[Seed] Database already has data, skipping seed");
      return;
    }

    console.log("[Seed] Seeding database with initial data...");

    const insertedCustomers = await db.insert(customers).values(CUSTOMER_DATA).returning();
    console.log(`[Seed] Inserted ${insertedCustomers.length} customers`);

    const insertedProducts = await db.insert(products).values(PRODUCT_DATA).returning();
    console.log(`[Seed] Inserted ${insertedProducts.length} products`);

    const purchaseData = [];
    const now = new Date();
    for (let i = 0; i < 80; i++) {
      const customer = insertedCustomers[Math.floor(Math.random() * insertedCustomers.length)];
      const product = insertedProducts[Math.floor(Math.random() * insertedProducts.length)];
      const quantity = 1 + Math.floor(Math.random() * 4);
      const daysAgo = Math.floor(Math.random() * 7);
      const purchaseDate = new Date(now);
      purchaseDate.setDate(purchaseDate.getDate() - daysAgo);
      purchaseDate.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));

      purchaseData.push({
        customerId: customer.id,
        productId: product.id,
        quantity,
        totalAmount: Math.round(product.price * quantity * 100) / 100,
        purchasedAt: purchaseDate,
      });
    }
    await db.insert(purchases).values(purchaseData);
    console.log(`[Seed] Inserted ${purchaseData.length} purchases`);

    const logData = [];
    const sources = ["web-server", "api-gateway", "payment-service", "auth-service", "inventory-service"];
    const levels = ["INFO", "INFO", "INFO", "WARN", "ERROR", "DEBUG"];
    for (let i = 0; i < 200; i++) {
      const hoursAgo = Math.floor(Math.random() * 24);
      const logDate = new Date(now);
      logDate.setHours(logDate.getHours() - hoursAgo);
      const level = levels[Math.floor(Math.random() * levels.length)];
      logData.push({
        source: sources[Math.floor(Math.random() * sources.length)],
        level,
        message: `${level === "ERROR" ? "Failed to process request" : level === "WARN" ? "Slow response detected" : "Request completed"} - endpoint=/api/v1/${["products", "orders", "users", "payments"][Math.floor(Math.random() * 4)]}`,
        metadata: { requestId: `req_${Date.now()}_${i}`, responseTime: 10 + Math.floor(Math.random() * 300) },
        timestamp: logDate,
      });
    }
    await db.insert(logEntries).values(logData);
    console.log(`[Seed] Inserted ${logData.length} log entries`);

    const diagData = [];
    for (let i = 0; i < 15; i++) {
      const hoursAgo = Math.floor(Math.random() * 12);
      const diagDate = new Date(now);
      diagDate.setHours(diagDate.getHours() - hoursAgo);
      diagData.push({
        eventType: ["performance_alert", "error_spike", "health_check", "capacity_warning"][Math.floor(Math.random() * 4)],
        severity: ["low", "medium", "high", "critical"][Math.floor(Math.random() * 4)],
        source: sources[Math.floor(Math.random() * sources.length)],
        message: ["Response time spike on API", "Error rate above threshold", "Service health check passed", "Memory usage warning"][Math.floor(Math.random() * 4)],
        responseTimeMs: 20 + Math.floor(Math.random() * 400),
        resolved: Math.random() > 0.3,
        timestamp: diagDate,
      });
    }
    await db.insert(diagnosticEvents).values(diagData);
    console.log(`[Seed] Inserted ${diagData.length} diagnostic events`);

    console.log("[Seed] Database seeding complete");
  } catch (error) {
    console.error("[Seed] Error seeding database:", error);
  }
}
