# LogLens - Smart Log Analyzer

## Overview
AI-powered e-commerce log analyzer that captures customer purchase statistics and system diagnostics. Features two main dashboards (Customer Insights and Tool Diagnostics) plus an AI Insights page powered by OpenAI. Includes a Splunk log simulation engine that continuously generates realistic e-commerce logs.

## Architecture
- **Frontend**: React + TypeScript + Vite, Shadcn UI, Recharts for charts, Wouter for routing
- **Backend**: Express.js with PostgreSQL (Drizzle ORM)
- **AI**: OpenAI via Replit AI Integrations (gpt-5-nano for insights)
- **Log Simulation**: Background interval-based engine generating realistic e-commerce logs

## Key Files
- `shared/schema.ts` - Data models (customers, products, purchases, logEntries, diagnosticEvents, aiInsights)
- `server/routes.ts` - API endpoints
- `server/storage.ts` - Database operations (DatabaseStorage class)
- `server/log-simulator.ts` - Splunk log simulation engine
- `server/seed.ts` - Database seeding with realistic data
- `server/db.ts` - Database connection
- `client/src/pages/customer-insights.tsx` - Customer analytics dashboard
- `client/src/pages/diagnostics.tsx` - System diagnostics dashboard
- `client/src/pages/ai-insights.tsx` - AI-generated insights page
- `client/src/components/app-sidebar.tsx` - Sidebar navigation
- `client/src/components/stat-card.tsx` - Reusable stat card component

## API Endpoints
- `GET /api/stats/customers` - Customer analytics data
- `GET /api/stats/diagnostics` - System diagnostics data
- `GET /api/ai-insights` - List AI insights
- `POST /api/ai-insights/generate` - Generate new AI insights

## Features
1. **Customer Insights**: Revenue over time, top products, category breakdown, age demographics, gender split, geographic distribution, customer segments
2. **Tool Diagnostics**: Log volume, error rates, response times, logs by level/source, recent alerts, system health
3. **AI Insights**: OpenAI-powered analysis of customer and system data
4. **Live Log Simulation**: Continuous Splunk-style log generation with varying severity levels

## User Preferences
- Dark mode by default
- Data refreshes automatically (10s for customer stats, 5s for diagnostics)
