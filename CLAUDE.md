# UA Well CRM — Project Context

## What this is

A CRM / community platform for **UA Well Community** — an ~80-member Ukrainian-speaking business club based in Germany (currently Munich + Augsburg, franchise-expansion model planned). Built by Webspirio (Oleksandr Chornous) for the club.

## Current status

**Prototype.** Client-side only. All data is Faker-seeded mock. No backend, no auth, no real persistence. Some write actions exist but only mutate localStorage (event registrations, lead notes).

## Stack

- React 19 + Vite + TypeScript (strict)
- shadcn/ui on top of `@base-ui/react` primitives (don't edit `src/components/ui/*` — wrap them)
- Tailwind CSS 4 (utility-first, CSS variables, next-themes for dark mode)
- React Router 7 (hash router)
- Zustand 5 with `persist` middleware for client-side state
- i18next with `uk` (default) and `de` locales — **namespace-per-file** layout in `src/i18n/locales/<lng>/<ns>.json`
- `@tanstack/react-table` for tables, Recharts for charts, Sonner for toasts
- Deterministic mock data via `faker.seed(42)` + `faker.setDefaultRefDate("2026-06-01")` in `src/data/index.ts`

Scripts: `npm run dev`, `npm run build` (runs `tsc -b` first), `npm run lint`, `npm run preview`. No test framework.

## Folder conventions

```
src/
  pages/<feature>/{list,detail,kanban}.tsx   — route components
  components/
    ui/            — shadcn primitives (DO NOT EDIT)
    layout/        — sidebar, header, theme/language/user switchers
    events/        — feature-scoped components
    charts/, data-table/, …
  data/*.ts        — Faker generators + exported instances; replace with API clients later
  stores/*.ts      — Zustand stores (localStorage-persisted)
  lib/*.ts         — pure helpers + config (tier configs, event-type configs, formatters, rules)
  types/index.ts   — source of truth for entity shapes
  i18n/            — config + locales (uk, de), namespace-per-file
  config/          — nav + site constants
```

## Data entities (see `src/types/index.ts`)

`Franchise`, `Manager`, `Lead` (9-stage funnel + `CallRecord[]`), `Member` (tier `start|standard|business`, status, referral code, activity rating), `CrmEvent` (+ `EventRegistration[]`, `requiresModeration` flag), `Invoice`, `Payment`, `DashboardStats`, `ActivityItem`.

## Feature status

| Area | UI built | Writes | Backend | External integrations |
|---|---|---|---|---|
| Dashboard (KPIs, funnel, revenue chart, recent activity) | ✅ | — | ❌ | ❌ |
| Leads: list, kanban, detail | ✅ read-only | Notes only (Zustand) | ❌ | ❌ |
| Members: list, detail | ✅ read-only | ❌ | ❌ | ❌ |
| Events: list, calendar, detail | ✅ | **Register / cancel / waitlist / moderation** (Zustand + localStorage) | ❌ | ❌ |
| Finance: dashboard, invoices | ✅ read-only | ❌ | ❌ | ❌ (Lexware not wired) |
| Franchises / Managers | ✅ basic | ❌ | ❌ | ❌ |
| Auth | — | — | ❌ | — |
| Payments | — | — | ❌ | ❌ (Stripe not wired) |
| Notifications (email/Telegram/WhatsApp) | — | — | ❌ | ❌ |

"Current user" today is a localStorage-backed impersonation stub (`src/lib/current-user.ts` + header dropdown). Swap for real auth when backend lands.

## Specs in `.input/`

TZ (technical specification) docs, Ukrainian/Russian, `.docx`. `.input/` is gitignored — never commit it.

- `UA_Well_TZ_v1_Section_1_Intro.docx` — Intro §1
- `UA_Well_TZ_Block_1_Sales.docx` — Block 1 Sales funnel (§13–30)
- `TZ_UA_Well_Block_Finance.docx` — Block 2 Finance with Lexware sync (§31–49)
- `UA_Well_Block3_50-53.docx` — Block 3a Member Portal (§50–53)
- `54-60 Мероприятия.docx` — Block 3b Events module (§54–60: calendar, registration, capacity, moderation, waitlist, reminders)
- `new-project.md` — original brief
- `members-roster.md` — real member bios (gitignored, not in repo)

## Budget reality (read this before proposing architecture)

Client revenue: **~€110–155K/yr**. Realistic IT ceiling: **€300–1K/mo SaaS + €10–20K one-time dev**. Anything bigger is financially unjustified.

Therefore:

- **Prefer SaaS + thin glue over custom code.** Don't propose €45K green-field builds.
- **Keep mock data** until the user explicitly authorizes a backend. When authorized, lean toward Supabase (free tier covers 80 members) or Directus/Pocketbase self-hosted.
- **Lexware stays the source of truth** for accounting (3 legal entities, tax compliance). Never replace it; never auto-generate invoice numbers locally — request them from Lexware.
- **KeyCRM** is the current CRM; HubSpot is a candidate replacement but not a given.
- **Ringostat** (IP phone) stays.
- **Telegram** is the current comms channel. **WhatsApp Business API** has real cost + certification lag — don't default to it.
- **Stripe / Mollie** are the default recommendation for payment collection; defer Lexware two-way sync to Phase 3.

## Known don'ts

- Don't edit files in `src/components/ui/` — wrap them in feature components instead.
- Don't seed mock generators with real member PII. Real bios live in `.input/members-roster.md` (gitignored) and are for reference only.
- Don't add a test framework in passing — propose it explicitly.
- Don't commit without being asked. Don't push without being asked.
- Don't replace Faker with real data fixtures unless the user asks.
- Don't auto-generate invoice numbers — Lexware is authoritative.
- Don't pick WhatsApp Business API lightly (cost + certification lag).
- Breaking changes to `src/types/index.ts` ripple across `src/data/*.ts` and every page that imports those types — make them deliberately.

## Deferred roadmap (for when backend is authorized)

- **Phase 1 (~2–3 wk, ~€2–4K):** Supabase (Postgres + Auth + RLS + edge functions). Replace `src/data/*.ts` with typed clients; keep Faker seeds for dev.
- **Phase 2 (~4–6 wk, ~€6–8K):** Stripe Checkout for €40 meetups + memberships; Resend + Telegram bot for notifications; moderation panel + server-side waitlist auto-promotion; sales-funnel writes (drag kanban, lead forms, call logs).
- **Phase 3 (ongoing, ~€200–500/mo SaaS):** HubSpot or KeyCRM sync via n8n/Zapier; Lexware two-way sync; Vimeo archive with token-gated access.
- **Deferred indefinitely:** full multi-tenant franchise isolation (build when franchisee #2 is real), referral rewards engine, activity-rating algorithm, WhatsApp Business API.
