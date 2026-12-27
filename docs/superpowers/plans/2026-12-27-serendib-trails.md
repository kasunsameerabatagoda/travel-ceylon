# Serendib Trails Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first, SEO-optimized Sri Lankan travel booking and inquiry web application (`Serendib Trails`) where local and foreign travelers submit inquiries and admins review, track, and respond via WhatsApp, Email, or Phone — ready to deploy on Vercel + PostgreSQL (Neon/Supabase) with zero-setup local SQLite via Node 24.

**Architecture:** Next.js 16 App Router (Server Components + SSG for SEO tour/destination pages) with a clean async `InquiryRepository` abstraction selecting Node 24's built-in `node:sqlite` locally and `pg` (PostgreSQL) when `DATABASE_URL` is configured in production. Admin routes and APIs are guarded by salted `scrypt` password verification and HMAC-SHA256 signed `HttpOnly` cookies.

**Architecture Diagram:**

```mermaid
graph TD
    subgraph "Public SEO Frontend (SSR / SSG)"
        HOME["/ Home + JSON-LD"]
        TOURS["/tours & /tours/[slug]"]
        DEST["/destinations & /destinations/[slug]"]
        INQ["/inquire (Local & Foreign Form)"]
        SEO["sitemap.xml & robots.txt"]
    end

    subgraph "Next.js API Layer"
        PUBAPI["POST /api/inquiries\n(Zod + Honeypot + Rate Limit)"]
        AUTHAPI["POST /api/admin/login|logout\n(scrypt + HMAC Cookie)"]
        ADMAPI["/api/admin/inquiries/*\n(CRUD + Reply + CSV Export)"]
    end

    subgraph "Admin Dashboard (Auth Guarded)"
        LOGIN["/admin/login"]
        INBOX["/admin (KPIs, Filters, Mobile Cards)"]
        DETAIL["/admin/inquiries/[id]\n(WhatsApp / Email / Call / Reply Log)"]
    end

    subgraph "Dual-Mode Repository"
        REPO["InquiryRepository Interface"]
        SQLITE["SQLite (node:sqlite)\n./data/serendib-trails.db"]
        PG["PostgreSQL (pg)\nNeon / Supabase on Vercel"]
    end

    INQ --> PUBAPI
    PUBAPI --> REPO
    LOGIN --> AUTHAPI
    INBOX --> ADMAPI
    DETAIL --> ADMAPI
    ADMAPI --> REPO
    REPO --> SQLITE
    REPO --> PG
```

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, `lucide-react`, `zod`, `node:sqlite` (local), `pg` (production Postgres), `tsx` + `node:test` (testing).

**Spec:** [2026-12-27-serendib-trails-design.md](file:///C:/Users/Admin/.gemini/antigravity/scratch/serendib-trails/docs/superpowers/specs/2026-12-27-serendib-trails-design.md)

## Global Constraints

- Project root: `C:\Users\Admin\.gemini\antigravity\scratch\serendib-trails`
- Node.js version: `>= 24.x` (uses built-in `node:sqlite` for local zero-compile SQLite)
- Responsive support: zero horizontal overflow at `375px` mobile width; all interactive controls `>= 44px` tap height on mobile
- Accessibility: WCAG AA contrast, semantic HTML5 landmarks, skip-to-content link, visible `:focus-visible` outlines
- Security: Zod validation server-side, parameterized SQL everywhere, CSV formula-injection neutralization, `scrypt` + `timingSafeEqual` auth, security headers in `next.config.ts`
- Central config: brand name, WhatsApp number, email, address, domain, and FX rate live solely in `src/lib/site-config.ts`
- Zero placeholder images: all 8 Sri Lanka photographs stored locally in `public/images/` and rendered via `next/image`

---

### Task 1: Project Scaffold, Config, Utilities & Photography

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`
- Create: `src/app/globals.css`
- Create: `src/lib/site-config.ts`, `src/lib/currency.ts`, `src/lib/communication.ts`
- Create: `public/images/*.png` (8 custom Sri Lanka images generated via `image-generator` subagent)
- Test: `tests/utils.test.ts`

**Interfaces:**
- Produces: `siteConfig`, `formatPrice(usd: number, currency: Currency): string`, `convertUsdToLkr(usd: number): number`, `buildWhatsAppUrl(phone: string, message: string): string`, `buildMailtoUrl(email: string, subject: string, body: string): string`, `buildTelUrl(phone: string): string`, `escapeCsvCell(value: unknown): string`, `REPLY_TEMPLATES`

- [ ] **Step 1:** Scaffold Next.js 16 + TypeScript + Tailwind v4 project files in `C:\Users\Admin\.gemini\antigravity\scratch\serendib-trails` and install dependencies (`next`, `react`, `react-dom`, `lucide-react`, `zod`, `pg`, `@types/pg`, `@types/node`, `@types/react`, `@types/react-dom`, `typescript`, `tailwindcss`, `@tailwindcss/postcss`, `tsx`).
- [ ] **Step 2:** Initialize Git repository (`git init`) and add `.gitignore` (ignoring `node_modules`, `.next`, `data/*.db*`, `.env.local`).
- [ ] **Step 3:** Generate 8 crisp Sri Lankan travel photographs in `public/images/`: `hero-sigiriya.png`, `dest-ella.png`, `dest-kandy.png`, `dest-mirissa.png`, `dest-yala.png`, `dest-galle.png`, `dest-nuwara-eliya.png`, `dest-trincomalee.png`.
- [ ] **Step 4:** Write `next.config.ts` (security headers + `serverExternalPackages: ['pg']`), `src/app/globals.css` (Tropical Ceylon palette tokens), `src/lib/site-config.ts`, `src/lib/currency.ts`, `src/lib/communication.ts`.
- [ ] **Step 5:** Write and run `tests/utils.test.ts` verifying currency formatting, WhatsApp URL sanitization, mailto encoding, and CSV formula-injection neutralization.

---

### Task 2: Domain Data (Tours, Destinations, FAQs) & Zod Schemas

**Files:**
- Create: `src/data/tours.ts`
- Create: `src/data/destinations.ts`
- Create: `src/data/faqs.ts`
- Create: `src/lib/validation.ts`
- Test: `tests/validation.test.ts`

**Interfaces:**
- Produces: `TOURS`, `getTourBySlug`, `DESTINATIONS`, `getDestinationBySlug`, `FAQS`, `inquiryInputSchema`, `adminUpdateSchema`, `adminReplySchema`, `loginSchema`, `formatReferenceCode(seq: number, year?: number): string`, `STATUS_LABELS`, `ACCOMMODATION_LABELS`, `TRANSPORT_LABELS`

- [ ] **Step 1:** Create `src/data/tours.ts` (8 realistic Sri Lanka tour packages with day-by-day itineraries, inclusions, exclusions, USD & LKR prices, categories, traveler audience `'both' | 'foreign' | 'local'`).
- [ ] **Step 2:** Create `src/data/destinations.ts` (8 SEO destination guides mapped to local `public/images/*.png` files) and `src/data/faqs.ts` (8 Q&As for foreign & local travelers).
- [ ] **Step 3:** Create `src/lib/validation.ts` with complete Zod validation rules for foreign & local traveler inquiries (contact details, dates vs flexible month, adults/children bounds, pickup, accommodation, transport, destinations, budget, honeypot).
- [ ] **Step 4:** Write and run `tests/validation.test.ts` testing valid foreign inquiry, valid local inquiry, invalid email/phone, date range rejection (`departure < arrival`), honeypot detection, and status transitions.

---

### Task 3: Dual-Mode Database Layer (SQLite + PostgreSQL) & Scripts

**Files:**
- Create: `src/lib/db/types.ts`
- Create: `src/lib/db/sqlite.ts`
- Create: `src/lib/db/postgres.ts`
- Create: `src/lib/db/index.ts`
- Create: `db/schema.postgres.sql`
- Create: `db/seed-admin.mjs`
- Create: `db/seed-sample-inquiries.mjs`
- Test: `tests/db.test.ts`

**Interfaces:**
- Consumes: `InquiryInput`, `AdminUpdateInput`, `AdminReplyInput` from `src/lib/validation.ts`
- Produces: `getRepository(): Promise<InquiryRepository>`, `InquiryRecord`, `InquiryReplyRecord`, `InquiryStats`, `InquiryListFilters`

- [ ] **Step 1:** Define `src/lib/db/types.ts` and the identical PostgreSQL schema in `db/schema.postgres.sql`.
- [ ] **Step 2:** Implement `src/lib/db/sqlite.ts` using `node:sqlite` (`DatabaseSync`, WAL mode, foreign keys ON, parameterized statements, safe JSON parsing, `ST-YYYY-NNNN` reference codes).
- [ ] **Step 3:** Implement `src/lib/db/postgres.ts` using `pg` (`Pool`, identical SQL behavior, parameterized `$1, $2` queries).
- [ ] **Step 4:** Implement `src/lib/db/index.ts` factory selecting Postgres when `DATABASE_URL` begins with `postgres://` or `postgresql://`, otherwise SQLite.
- [ ] **Step 5:** Create `db/seed-admin.mjs` (outputs salted `scrypt` password hash for `.env`) and `db/seed-sample-inquiries.mjs` (seeds realistic foreign + local inquiries for demo inspection).
- [ ] **Step 6:** Write and run `tests/db.test.ts` covering `create`, `list` (status/type/search filters), `getById`, `update`, `addReply`, `getStats`, `exportRows`, and `delete` cascade against an isolated temp SQLite file.

---

### Task 4: Admin Authentication & Rate Limiting

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/lib/rate-limit.ts`
- Test: `tests/auth.test.ts`

**Interfaces:**
- Produces: `hashPassword`, `verifyPassword`, `verifyAdminCredentials`, `signSessionToken`, `verifySessionToken`, `getAdminSession`, `createSessionCookieHeader`, `clearSessionCookieHeader`, `checkRateLimit`

- [ ] **Step 1:** Implement `src/lib/auth.ts` with salted `crypto.scryptSync`, `crypto.timingSafeEqual`, HMAC-SHA256 signed cookies (`st_session`), strict production env validation, and `HttpOnly; SameSite=Lax; Path=/` cookie helpers.
- [ ] **Step 2:** Implement `src/lib/rate-limit.ts` (sliding window limiter keyed by IP + bucket).
- [ ] **Step 3:** Write and run `tests/auth.test.ts` testing password hashing/verification, valid/expired/tampered tokens, and rate-limit enforcement.

---

### Task 5: API Route Handlers

**Files:**
- Create: `src/app/api/inquiries/route.ts`
- Create: `src/app/api/admin/login/route.ts`
- Create: `src/app/api/admin/logout/route.ts`
- Create: `src/app/api/admin/inquiries/route.ts`
- Create: `src/app/api/admin/inquiries/export/route.ts`
- Create: `src/app/api/admin/inquiries/[id]/route.ts`
- Create: `src/app/api/admin/inquiries/[id]/reply/route.ts`
- Create: `src/app/api/health/route.ts`

**Interfaces:**
- Consumes: `getRepository`, `inquiryInputSchema`, `adminUpdateSchema`, `adminReplySchema`, `loginSchema`, `getAdminSession`, `checkRateLimit`, `escapeCsvCell`
- Produces: Full REST JSON API + safe CSV export stream

- [ ] **Step 1:** Implement public `POST /api/inquiries` (rate limit, honeypot short-circuit returning fake success without polluting DB, Zod validation, persist, return `201` with `reference_code` + summary) and `GET /api/health`.
- [ ] **Step 2:** Implement `POST /api/admin/login` and `POST /api/admin/logout`.
- [ ] **Step 3:** Implement auth-guarded `GET /api/admin/inquiries`, `GET /api/admin/inquiries/export`, `GET/PATCH/DELETE /api/admin/inquiries/[id]`, and `POST /api/admin/inquiries/[id]/reply` (with optional Resend email API dispatch when `RESEND_API_KEY` + `RESEND_FROM_EMAIL` exist).

---

### Task 6: Shared Layout, Currency Toggle, SEO Files & UI Components

**Files:**
- Create: `src/components/CurrencyContext.tsx`
- Create: `src/components/PriceTag.tsx`
- Create: `src/components/JsonLd.tsx`
- Create: `src/components/SiteHeader.tsx`
- Create: `src/components/SiteFooter.tsx`
- Create: `src/components/MobileActionBar.tsx`
- Create: `src/components/TourCard.tsx`
- Create: `src/components/DestinationCard.tsx`
- Create: `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/not-found.tsx`, `src/app/privacy/page.tsx`

- [ ] **Step 1:** Build `CurrencyContext.tsx` (USD / LKR toggle persisted safely in `localStorage`) and `PriceTag.tsx`.
- [ ] **Step 2:** Build accessible `SiteHeader.tsx` (desktop links + mobile slide-over drawer + currency switcher), `SiteFooter.tsx`, and `MobileActionBar.tsx` (hidden on `/admin` and desktop).
- [ ] **Step 3:** Build `TourCard.tsx`, `DestinationCard.tsx`, and `JsonLd.tsx`.
- [ ] **Step 4:** Wire `src/app/layout.tsx` (`Fraunces` + `Plus Jakarta Sans`, `metadataBase`, OpenGraph, Twitter Card, skip link) plus `sitemap.ts`, `robots.ts`, `not-found.tsx`, and `privacy/page.tsx`.

---

### Task 7: Public SEO Pages & Complete Inquiry Form

**Files:**
- Create: `src/app/page.tsx`
- Create: `src/app/tours/page.tsx`, `src/components/TourCatalogClient.tsx`
- Create: `src/app/tours/[slug]/page.tsx`
- Create: `src/app/destinations/page.tsx`
- Create: `src/app/destinations/[slug]/page.tsx`
- Create: `src/app/inquire/page.tsx`, `src/components/InquiryForm.tsx`

- [ ] **Step 1:** Build Home page (`/`) with Sigiriya hero, trust strip, featured destinations, curated tours, Foreign vs. Local value section, 3-step booking flow, testimonials, native `<details>` FAQ accordion, bottom inquiry banner, and `TravelAgency` + `FAQPage` JSON-LD.
- [ ] **Step 2:** Build `/tours` filterable catalog (`TourCatalogClient.tsx`) and `/tours/[slug]` SSG detail page with itinerary, inclusions/exclusions, `TouristTrip` + `BreadcrumbList` JSON-LD, and pre-filled inquiry CTA.
- [ ] **Step 3:** Build `/destinations` and `/destinations/[slug]` SSG travel guides with nearby tours and `TouristDestination` + `BreadcrumbList` JSON-LD.
- [ ] **Step 4:** Build `/inquire` (`InquiryForm.tsx`) collecting full traveler contact details and required trip details for both **Foreign** and **Local** travelers, query-param pre-fill (`?tour=...&destination=...`), clear inline validation errors, honeypot field, and polished confirmation view with `reference_code` + instant WhatsApp button.

---

### Task 8: Admin Dashboard UI (`/admin`)

**Files:**
- Create: `src/app/admin/layout.tsx`
- Create: `src/app/admin/login/page.tsx`, `src/components/AdminLoginForm.tsx`
- Create: `src/app/admin/page.tsx`, `src/components/AdminInboxClient.tsx`
- Create: `src/app/admin/inquiries/[id]/page.tsx`, `src/components/AdminInquiryDetailClient.tsx`

- [ ] **Step 1:** Build dedicated `/admin/layout.tsx` and `/admin/login` with server-side session redirect guards.
- [ ] **Step 2:** Build `/admin` Inquiries Inbox (`AdminInboxClient.tsx`) with KPI summary cards, search, status filter pills, Local/Foreign filter, CSV export button, responsive desktop table (`md+`) and mobile touch cards (`< md`).
- [ ] **Step 3:** Build `/admin/inquiries/[id]` (`AdminInquiryDetailClient.tsx`) showcasing all traveler **contact details** and **required trip details**, status & quote editor, internal notes, quick-reply templates, one-click **WhatsApp**, **Email** (`mailto:` + optional Resend API), and **Call** actions, chronological reply timeline, and `<dialog>` delete confirmation.

---

### Task 9: Hosting Docs, Automated Tests, Build & Browser Verification

**Files:**
- Create: `.env.example`
- Create: `DEPLOYMENT.md`
- Create: `README.md`

- [ ] **Step 1:** Write `.env.example`, `DEPLOYMENT.md` (Vercel + Neon/Supabase step-by-step hosting guide, env vars, custom domain, Google Search Console), and `README.md`.
- [ ] **Step 2:** Seed sample inquiries into local DB (`node db/seed-sample-inquiries.mjs`).
- [ ] **Step 3:** Run unit & DB integration tests (`node --import tsx --test tests/*.test.ts`), `npx tsc --noEmit`, and `npm run build`. Fix any issues found.
- [ ] **Step 4:** Start the production server locally, run API smoke tests (submit foreign & local inquiries, verify `/api/admin/inquiries` returns `401` unauthenticated, login, fetch, patch, reply, export CSV), and visually verify desktop (`1440px`) + mobile (`390px`) layouts using the `browser` subagent (and stop the server cleanly).
- [ ] **Step 5:** Commit clean git history and summarize how to run locally and deploy to production hosting.
