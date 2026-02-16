import { storage } from "./storage";

const LOG_SOURCES = ["web-server", "api-gateway", "payment-service", "auth-service", "inventory-service", "search-service"];
const LOG_LEVELS = ["INFO", "WARN", "ERROR", "DEBUG"];
const LOG_LEVEL_WEIGHTS = [60, 20, 10, 10];

const LOG_MESSAGES: Record<string, string[]> = {
  INFO: [
    "Request processed successfully",
    "User session started",
    "Cache hit for product catalog",
    "Order confirmation email sent",
    "Inventory sync completed",
    "Payment gateway response received",
    "Search index updated",
    "User authentication successful",
    "Database connection pool refreshed",
    "CDN cache invalidation completed",
  ],
  WARN: [
    "High response time detected: {time}ms",
    "Database connection pool nearing capacity",
    "Rate limit approaching for API endpoint",
    "Slow query detected on product search",
    "Memory usage above 80%",
    "Cache miss rate increasing",
    "SSL certificate expiring in 30 days",
  ],
  ERROR: [
    "Failed to process payment: timeout",
    "Database connection refused",
    "Internal server error on checkout endpoint",
    "Failed to send notification email",
    "Inventory service unavailable",
    "Authentication token expired unexpectedly",
    "Search index corruption detected",
  ],
  DEBUG: [
    "Parsing request headers",
    "Executing product query with filters",
    "Session token validated",
    "Cache key generated: {key}",
    "Middleware chain completed in {time}ms",
  ],
};

const DIAGNOSTIC_TYPES = [
  "performance_alert",
  "error_spike",
  "health_check",
  "capacity_warning",
  "service_degradation",
];

const SEVERITIES = ["low", "medium", "high", "critical"];

function weightedRandom(weights: number[]) {
  const total = weights.reduce((s, w) => s + w, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

function generateLogEntry() {
  const levelIndex = weightedRandom(LOG_LEVEL_WEIGHTS);
  const level = LOG_LEVELS[levelIndex];
  const source = LOG_SOURCES[Math.floor(Math.random() * LOG_SOURCES.length)];
  const messages = LOG_MESSAGES[level];
  let message = messages[Math.floor(Math.random() * messages.length)];
  message = message
    .replace("{time}", String(50 + Math.floor(Math.random() * 500)))
    .replace("{key}", `prod_${Math.floor(Math.random() * 10000)}`);

  return {
    source,
    level,
    message,
    metadata: {
      requestId: `req_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
      responseTime: 10 + Math.floor(Math.random() * 300),
    },
  };
}

function generateDiagnosticEvent() {
  const eventType = DIAGNOSTIC_TYPES[Math.floor(Math.random() * DIAGNOSTIC_TYPES.length)];
  const severity = SEVERITIES[Math.floor(Math.random() * SEVERITIES.length)];
  const source = LOG_SOURCES[Math.floor(Math.random() * LOG_SOURCES.length)];

  const messages: Record<string, string[]> = {
    performance_alert: [
      "Response time spike detected on checkout API",
      "Database query latency increased by 150%",
      "CDN response time degraded in US-East region",
    ],
    error_spike: [
      "Error rate increased by 200% in the last 5 minutes",
      "Payment processing errors spiking",
      "Authentication failures above threshold",
    ],
    health_check: [
      "Health check passed with warnings",
      "Service responding with degraded performance",
      "All endpoints healthy",
    ],
    capacity_warning: [
      "Database connections at 85% capacity",
      "Disk usage approaching 90%",
      "Memory utilization trending upward",
    ],
    service_degradation: [
      "Search service latency above SLA threshold",
      "Inventory sync falling behind schedule",
      "Email delivery service experiencing delays",
    ],
  };

  const eventMessages = messages[eventType] || messages.health_check;
  const message = eventMessages[Math.floor(Math.random() * eventMessages.length)];

  return {
    eventType,
    severity,
    source,
    message,
    responseTimeMs: 20 + Math.floor(Math.random() * 400),
    resolved: Math.random() > 0.4,
  };
}

let simulatorInterval: ReturnType<typeof setInterval> | null = null;

export function startLogSimulator() {
  if (simulatorInterval) return;

  console.log("[LogSimulator] Starting Splunk log simulation engine...");

  simulatorInterval = setInterval(async () => {
    try {
      const batchSize = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < batchSize; i++) {
        const logEntry = generateLogEntry();
        await storage.createLogEntry(logEntry as any);
      }

      if (Math.random() < 0.15) {
        const diagEvent = generateDiagnosticEvent();
        await storage.createDiagnosticEvent(diagEvent as any);
      }
    } catch (error) {
      console.error("[LogSimulator] Error generating logs:", error);
    }
  }, 3000);
}

export function stopLogSimulator() {
  if (simulatorInterval) {
    clearInterval(simulatorInterval);
    simulatorInterval = null;
    console.log("[LogSimulator] Stopped");
  }
}
