# ThreatLens AI 🛡️

> **AI-Powered Cyber Threat Intelligence Platform**
> 
> Production-ready SOC dashboard that automatically collects cybersecurity news, analyzes with Gemini AI, extracts IOCs, maps MITRE ATT&CK techniques, and presents everything in a modern dark-theme interface.

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 20+
- npm 10+
- A Google Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))

### 2. Configure Environment

```bash
# Copy the example env file
copy .env.example .env
```

Edit `.env` and add your **Gemini API key**:
```env
GEMINI_API_KEY="your-gemini-api-key-here"
```

### 3. Install & Setup

```bash
# Install dependencies (already done)
npm install

# Initialize database
npx prisma migrate dev

# Seed with sample data (actors, CVEs, MITRE techniques, articles)
npm run db:seed
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Default credentials:**
| Role    | Email                      | Password    |
|---------|----------------------------|-------------|
| Admin   | admin@threatlens.ai        | admin123    |
| Analyst | analyst@threatlens.ai      | analyst123  |

---

## 🔄 Ingesting Live Threat Intelligence

Click **"Fetch Latest"** in the dashboard header, or call the API:

```bash
curl -X POST http://localhost:3000/api/ingest \
  -H "Authorization: Bearer threatlens-ingest-secret-key"
```

This fetches from all 13 configured RSS sources and runs AI analysis on each article.

---

## 🏗️ Architecture

```
threatlens-ai/
├── app/
│   ├── (dashboard)/          # Dashboard pages (Sidebar layout)
│   │   ├── dashboard/        # Overview with stats & charts
│   │   ├── threats/          # Latest threats with filters
│   │   ├── cves/             # CVE intelligence
│   │   ├── actors/           # Threat actor profiles
│   │   ├── mitre/            # MITRE ATT&CK matrix
│   │   ├── iocs/             # IOC browser & search
│   │   ├── news/             # Raw news feed
│   │   ├── reports/          # Executive briefings (PDF export)
│   │   └── chat/             # AI analyst assistant (RAG)
│   └── api/                  # REST API routes
│       ├── articles/         # Article CRUD + search
│       ├── cves/             # CVE list & detail
│       ├── actors/           # Threat actors
│       ├── iocs/             # IOC search
│       ├── mitre/            # ATT&CK techniques
│       ├── stats/            # Dashboard statistics
│       ├── reports/          # Report generation
│       ├── chat/             # RAG chatbot
│       ├── ingest/           # Manual ingest trigger
│       ├── auth/             # Login/logout
│       └── scheduler/        # Cron trigger
├── components/               # React components
│   ├── Sidebar.tsx
│   ├── Header.tsx
│   ├── ThreatFeed.tsx
│   ├── StatCard.tsx
│   ├── SeverityBadge.tsx
│   ├── TopActors.tsx
│   ├── RecentCVEs.tsx
│   └── charts/               # Recharts components
├── lib/
│   ├── ai/
│   │   ├── gemini.ts         # Gemini AI client
│   │   ├── schemas.ts        # Zod output schemas
│   │   └── ioc-extractor.ts  # Regex IOC extraction
│   ├── auth/
│   │   └── jwt.ts            # JWT authentication
│   ├── ingest/
│   │   ├── sources.ts        # 13 feed sources registry
│   │   ├── rss.ts            # RSS feed parser
│   │   └── pipeline.ts       # ETL orchestrator
│   ├── db.ts                 # Prisma client
│   ├── scheduler.ts          # node-cron hourly job
│   └── utils.ts              # Shared utilities
├── prisma/
│   ├── schema.prisma         # Database schema
│   ├── config.ts             # Prisma 7 config
│   └── seed.ts               # Sample data seeder
└── prisma.config.ts          # Root Prisma config
```

---

## 🤖 Intelligence Sources (13 Feeds)

| Source | Type | Category |
|--------|------|----------|
| The Hacker News | RSS | General |
| Krebs on Security | RSS | General |
| Dark Reading | RSS | General |
| CyberScoop | RSS | Policy |
| BleepingComputer | RSS | Technical |
| SANS ISC | RSS | Technical |
| Microsoft Security Blog | RSS | Vendor |
| Google Cloud Security | RSS | Vendor |
| Palo Alto Unit 42 | RSS | Threat Intel |
| CrowdStrike Blog | RSS | Threat Intel |
| Cisco Talos | RSS | Threat Intel |
| CISA Alerts | RSS | Government |
| NIST NVD | RSS | Vulnerability |

---

## ⚙️ Configuration

Key `.env` variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key | Yes (for AI) |
| `DATABASE_URL` | SQLite path or PostgreSQL URL | Yes |
| `JWT_SECRET` | Secret for JWT tokens | Yes |
| `INGEST_SECRET` | Secret for cron trigger endpoint | Recommended |
| `INGEST_CRON` | Cron expression (default: hourly) | No |

---

## 🛡️ Security Features

- **JWT Authentication** with httpOnly cookies
- **RBAC**: Admin, Analyst, Viewer roles
- **Audit Logging** for all actions
- **Rate Limiting** on API endpoints
- **Input Validation** with Zod schemas
- **Security Headers** (CSP, X-Frame-Options, etc.)

---

## 📊 AI Features (requires Gemini API key)

For each article, the AI generates:
- ✅ Executive Summary (non-technical)
- ✅ Technical Analysis
- ✅ Risk Assessment
- ✅ Recommended Actions
- ✅ Severity Classification (Critical/High/Medium/Low)
- ✅ Category Classification (13 categories)
- ✅ Threat Actor Identification
- ✅ Malware Family Extraction
- ✅ CVE Identification
- ✅ MITRE ATT&CK Mapping
- ✅ IOC Extraction (IP, Domain, Hash, URL, Email)
- ✅ Confidence Score

---

## 🔧 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run db:migrate   # Run database migrations
npm run db:seed      # Seed sample data
npm run db:studio    # Open Prisma Studio
npm run db:reset     # Reset database (⚠️ destructive)
```

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 (dark theme) |
| Charts | Recharts |
| Database | SQLite (Prisma 7) → PostgreSQL-ready |
| AI | Google Gemini 1.5 Flash |
| Auth | JWT (jose) + bcryptjs |
| RSS | rss-parser |
| Scheduler | node-cron |
| Export | jsPDF |
| Validation | Zod |

---

## 🚢 Production Deployment

### PostgreSQL Switch

1. Update `.env`:
```env
DATABASE_URL="postgresql://user:password@host:5432/threatlens"
```

2. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
}
```

3. Update `prisma.config.ts` to use `@prisma/adapter-pg`

### Docker

```bash
docker-compose up -d
```

---

*Built with ❤️ by ThreatLens AI — Protecting defenders with intelligence*
