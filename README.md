# GramDarpan — Adarsh Gram Gap Analysis Portal

**Identification of Infrastructure, Amenities and Service Gaps in SC-Majority Villages for Adarsh Gram Declaration** under **PM-AJAY** (Adarsh Gram component / erstwhile PMAGY), Ministry of Social Justice & Empowerment.

> Smart India Hackathon project
> **Lakshmanan T** · Reg. No. 723724104114 · CSE 3rd Year
> VSB College of Engineering and Technical Campus

## The Problem

Villages with ≥40% SC population and ≥500 total population are to be developed into **Adarsh Grams** by saturating monitorable socio-economic indicators across 10 domains. Today, need-assessment is manual, paper-based, and there is no unified way to see *which village lacks what*, *how much it costs to fix*, and *which villages deserve funds first*.

## The Solution

A digital gap-identification and monitoring platform:

- 📊 **National dashboard** — saturation index, domain-wise gaps, status distribution
- 🏘️ **Village registry** — search/filter, eligibility check (SC% ≥ 40, pop ≥ 500)
- ✅ **Need-assessment module** — 40 monitorable indicators across 10 PMAGY domains, toggled by field officers in real time
- 🧮 **Gap-score engine** — weighted composite saturation index per village; automatic "fit for Adarsh Gram declaration" check (≥95% composite, no domain below 80%)
- 🎯 **Priority ranking** — (100 − saturation) × log₁₀(SC population): worst-served, largest SC habitations get funds first
- 🗺️ **GIS map** — Leaflet map with villages coloured by gap severity
- 📄 **Reports** — district-wise progress + CSV exports (Village Summary, Gap Register / VDP input)
- 🔐 **Role-based demo login** — Ministry Admin / State Nodal Officer / Village Level Officer

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS |
| Charts & GIS | Recharts, Leaflet / react-leaflet + OpenStreetMap |
| Backend | Next.js API Routes (REST) |
| Database | PostgreSQL + Prisma ORM |
| Auth | Cookie session (demo) |

## Getting Started

```bash
# 1. install dependencies
npm install

# 2. start PostgreSQL (or use your own and edit .env)
docker compose up -d

# 3. configure environment
cp .env.example .env

# 4. create tables + seed 24 villages, 10 domains, 40 indicators
npm run db:push
npm run db:seed

# 5. run
npm run dev
```

Open http://localhost:3000 — login with `admin / admin123`.

## Demo Accounts

| Username | Password | Role |
|---|---|---|
| admin | admin123 | Ministry Admin |
| state | state123 | State Nodal Officer |
| officer | officer123 | Village Level Officer |

## Domain Model

`Village` →  `Assessment` (per indicator) → `Indicator` → `Domain` (10 PMAGY domains: Drinking Water & Sanitation, Education, Health & Nutrition, Rural Roads & Housing, Electricity & Clean Fuel, Agricultural Practices, Financial Inclusion, Digitization, Livelihood & Skill Development, Social Security & Empowerment).

Gap-score logic lives in [`src/lib/score.ts`](src/lib/score.ts).

## API

| Endpoint | Description |
|---|---|
| `GET /api/villages` | Villages with computed scores (map feed) |
| `POST /api/villages` | Register village + blank assessment |
| `PATCH /api/assessments/:id` | Update indicator status / cost / funding |
| `GET /api/export?type=villages\|gaps` | CSV exports |

## Disclaimer

Seed data is illustrative sample data for demonstration; in production the portal would ingest Census/SECC, Mission Antyodaya and PM-AJAY MIS datasets.
