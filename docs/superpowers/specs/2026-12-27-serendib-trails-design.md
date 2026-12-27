# Serendib Trails — Design Specification

**Date:** 2026-12-27
**Project Path:** `C:\Users\Admin\.gemini\antigravity\scratch\serendib-trails`
**Status:** Draft — Pending User Review

## 1. Overview & Goals

**Serendib Trails** is a mobile-first, SEO-optimized Sri Lankan travel booking and inquiry web application designed for both **foreign travelers** (USD pricing, airport pickup, country code, multi-day itineraries) and **local Sri Lankan travelers** (LKR pricing, weekend getaways, local pickup cities).

Travelers explore Sri Lanka destinations and curated tour packages, then submit detailed travel inquiries with all contact and trip requirements. Agency admins sign in to a mobile-responsive `/admin` dashboard to review inquiries, track statuses, record quotes and replies, and respond directly via one-click **WhatsApp**, **Email**, or **Phone**.

The app runs immediately locally using Node.js 24's built-in `node:sqlite` database and switches cleanly to **PostgreSQL (Neon / Supabase)** when deployed to **Vercel** by setting `DATABASE_URL`.

## 2. Non-Goals (Scope Boundaries)

- No online card payment checkout or live hotel/flight GDS inventory.
- No customer login portal or two-way real-time chat (travelers receive responses via WhatsApp/Email/Phone).
- No multi-role RBAC beyond a single configurable agency admin account (easy to extend later).
- No CMS editor UI for packages/destinations in v1 (stored cleanly in `src/data/tours.ts` and `src/data/destinations.ts` for fast SSG/SEO).

## 3. Architecture & Technology Stack

- **Framework:** Next.js 16 (App Router, TypeScript, React 19, Server Components by default)
- **Styling:** Tailwind CSS v4 with Tropical Ceylon design tokens in `src/app/globals.css`
- **Fonts:** `Fraunces` (editorial serif headings) & `Plus Jakarta Sans` (clean sans body) via `next/font/google`
- **Icons:** `lucide-react`
- **Validation:** `zod` (shared schemas for client UX and server enforcement)
- **Database Layer (`src/lib/db/`):**
  - Clean async `InquiryRepository` interface (`create`, `list`, `getById`, `update`, `addReply`, `delete`, `getStats`, `exportRows`)
  - **Local driver (`sqlite.ts`):** Uses Node 24's built-in `node:sqlite` (`DatabaseSync`) storing data at `./data/serendib-trails.db` (auto-initialized on first access, WAL mode enabled, foreign keys ON). Zero native C++ compilation required on Windows.
  - **Production driver (`postgres.ts`):** Uses `pg` (`Pool`) whenever `DATABASE_URL` starts with `postgres://` or `postgresql://`. Ready for Neon, Supabase, or Vercel Postgres with identical schema in `db/schema.postgres.sql`.
  - Factory (`index.ts`) selects driver cleanly based on `process.env.DATABASE_URL`.
- **Authentication (`src/lib/auth.ts`):**
  - Admin email & password configured via env vars (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` using salted `crypto.scryptSync`, plus safe local default fallback ONLY in non-production when unset so local demo works immediately — documented clearly with `.env.example` and strict warning to set secrets in prod).
  - Session token: HMAC-SHA256 signed payload (`email`, `exp`) stored in `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` (in production) cookie (`st_session`), verified using `crypto.timingSafeEqual`.
  - Middleware/server helper guards all `/admin` (except `/admin/login`) and `/api/admin/*` routes.
- **Central Configuration (`src/lib/site-config.ts`):**
  - Single source of truth for brand name (`Serendib Trails`), tagline, site URL, WhatsApp number, phone, email, Colombo office address, social links, default USD-to-LKR rate, and SEO keywords.
- **Optional Email Sending:**
  - One-click `mailto:` works out of the box with pre-filled subject & body.
  - If `RESEND_API_KEY` and `RESEND_FROM_EMAIL` are configured, admin can also send an email reply directly from the inquiry page via `POST /api/admin/inquiries/[id]/reply` (gracefully falls back to logging + opening `mailto:` when unset).

## 4. Data Model

### 4.1 `inquiries` Table
| Column | Type | Notes |
|---|---|---|
| `id` | `INTEGER` PK / `SERIAL` | Auto-increment ID |
| `reference_code` | `TEXT` UNIQUE NOT NULL | Format `ST-YYYY-NNNN` (e.g., `ST-2026-0001`) |
| `traveler_type` | `TEXT` NOT NULL | `'foreign'` or `'local'` |
| `full_name` | `TEXT` NOT NULL | Traveler full name |
| `email` | `TEXT` NOT NULL | Validated email |
| `phone_whatsapp` | `TEXT` NOT NULL | Phone/WhatsApp with country code (e.g., `+94 77 123 4567`, `+44 7700 900077`) |
| `country` | `TEXT` NOT NULL | Country of residence (auto-set to `Sri Lanka` for local, selectable for foreign) |
| `preferred_contact` | `TEXT` NOT NULL | `'whatsapp'`, `'email'`, or `'phone'` |
| `tour_slug` | `TEXT` | Selected package slug or `null` for custom trip |
| `tour_title` | `TEXT` | Display title snapshot at submission |
| `arrival_date` | `TEXT` | ISO `YYYY-MM-DD` or `null` if flexible |
| `departure_date` | `TEXT` | ISO `YYYY-MM-DD` or `null` if flexible |
| `flexible_month` | `TEXT` | Optional text (e.g., `March 2027`) |
| `adults` | `INTEGER` NOT NULL | `1..30` |
| `children` | `INTEGER` NOT NULL | `0..20` |
| `pickup_location` | `TEXT` NOT NULL | e.g., `Bandaranaike Airport (CMB)`, `Colombo`, `Kandy`, `Galle` |
| `accommodation_tier` | `TEXT` NOT NULL | `'budget'`, `'midrange'`, `'boutique'`, `'luxury'` |
| `transport_type` | `TEXT` NOT NULL | `'car_driver'`, `'van_driver'`, `'chauffeur_guide'`, `'self_arrange'` |
| `destinations_json` | `TEXT` NOT NULL | JSON array of selected destination names |
| `budget_range` | `TEXT` NOT NULL | e.g., `USD 1,000 - 2,000` or `LKR 75,000 - 150,000` |
| `currency` | `TEXT` NOT NULL | `'USD'` or `'LKR'` |
| `special_requests` | `TEXT` | Optional dietary, honeymoon, baby seat, visa assist notes |
| `status` | `TEXT` NOT NULL | `'new'`, `'in_review'`, `'quoted'`, `'confirmed'`, `'closed'` |
| `quoted_amount` | `TEXT` | Optional admin quote (e.g., `USD 1,450`) |
| `admin_notes` | `TEXT` | Internal agency notes |
| `source_page` | `TEXT` | e.g., `/tours/cultural-triangle-7-days` or `/inquire` |
| `created_at` | `TEXT` NOT NULL | ISO 8601 UTC timestamp |
| `updated_at` | `TEXT` NOT NULL | ISO 8601 UTC timestamp |

### 4.2 `inquiry_replies` Table
| Column | Type | Notes |
|---|---|---|
| `id` | `INTEGER` PK / `SERIAL` | Auto-increment ID |
| `inquiry_id` | `INTEGER` NOT NULL FK | References `inquiries(id)` ON DELETE CASCADE |
| `channel` | `TEXT` NOT NULL | `'whatsapp'`, `'email'`, `'phone'`, `'note'` |
| `message` | `TEXT` NOT NULL | Reply message or call summary |
| `quoted_amount` | `TEXT` | Optional quote referenced in reply |
| `sent_via_api` | `INTEGER` NOT NULL | `1` if dispatched via Resend email API, `0` if manual/logged |
| `admin_email` | `TEXT` NOT NULL | Admin who sent/logged the reply |
| `created_at` | `TEXT` NOT NULL | ISO 8601 UTC timestamp |

## 5. Pages & Routes

### 5.1 Public SEO Pages
- `/` — **Home Page:** Full-bleed Sri Lanka hero with search/trip-planner CTA, currency toggle (`USD` / `LKR`), trust strip (SLTDA-style standards, 24/7 WhatsApp, English/Sinhala/Tamil drivers, flexible cancellation), featured destinations grid, curated tour packages grid, "How Booking Works" 3-step strip, Local vs. Foreign traveler value cards, traveler testimonials, FAQ accordion (with `FAQPage` JSON-LD), and inline quick inquiry CTA.
- `/tours` — **Tour Packages Catalog:** Filterable by category (`Cultural`, `Hill Country`, `Wildlife`, `Beach`, `Honeymoon`, `Local Weekend`), duration, and traveler type (`All`, `Foreign`, `Local`). Displays live prices in selected currency (`USD` or `LKR`).
- `/tours/[slug]` — **Tour Detail Page (SSG):** Hero image, highlights, day-by-day itinerary, inclusions & exclusions, best season, transparent USD & LKR pricing, related tours, `TouristTrip` & `BreadcrumbList` JSON-LD, and sticky "Inquire About This Tour" button linking to `/inquire?tour=[slug]`.
- `/destinations` — **Destinations Index:** 8 iconic Sri Lankan regions (Sigiriya, Ella, Kandy, Galle Fort, Mirissa, Yala National Park, Nuwara Eliya, Trincomalee).
- `/destinations/[slug]` — **Destination Guide (SSG):** Rich travel guide (best time to visit, top things to do, ideal stay duration, getting there, nearby tours, inquiry CTA) targeting high-intent organic keywords.
- `/inquire` — **Dedicated Travel Inquiry Page:** Complete, mobile-friendly form separated into clear steps/sections:
  1. Traveler Type (`Foreign Traveler` / `Local Sri Lankan`)
  2. Contact Details (Full Name, Email, Phone/WhatsApp, Country, Preferred Contact Method)
  3. Trip Requirements (Tour Package or Custom Trip, Dates or Flexible Month, Adults & Children, Pickup Location, Accommodation Tier, Transport Preference, Destinations checklist, Budget Range, Special Requests)
  - Supports `?tour=<slug>` and `?destination=<slug>` query pre-fill.
  - Honeypot field (`company_website`) + rate limiting against spam.
  - Displays polished confirmation panel with generated `reference_code`, summary of details, and one-click WhatsApp button to message the agency immediately.
- `/privacy` — Simple privacy notice explaining traveler inquiry data handling.
- `/sitemap.xml` & `/robots.txt` — Dynamically generated via Next.js App Router conventions (`src/app/sitemap.ts`, `src/app/robots.ts`).

### 5.2 Admin Pages (Auth Protected)
- `/admin/login` — Clean agency login page.
- `/admin` — **Inquiries Inbox:**
  - KPI strip: Total Inquiries, New, Quoted, Confirmed, Foreign vs. Local count.
  - Search (name, email, phone, reference code, destination), status filter pills, traveler type filter (`All` / `Foreign` / `Local`).
  - Responsive layout: structured data table on desktop, scannable touch cards on mobile.
  - Actions: View/Respond, quick status badge, CSV export button.
- `/admin/inquiries/[id]` — **Inquiry Detail & Response Page:**
  - Full traveler **Contact Details card** (with one-click copy, WhatsApp, Email, Call buttons).
  - Full **Required Trip Details card** (dates/flexibility, party size, pickup, hotel tier, transport, selected destinations, budget, tour package link, special requests).
  - **Quick Respond composer:** Pre-built editable response templates (e.g., *Acknowledge Inquiry*, *Send Custom Quote*, *Confirm Booking*) that auto-insert the traveler's name, reference code, and trip dates. Buttons to:
    - Open **WhatsApp** (`https://wa.me/<digits>?text=...`) & log reply
    - Open **Email** (`mailto:...`) or send via Resend API & log reply
    - Place **Phone Call** (`tel:...`) & log call note
    - Save **Internal Note**
  - **Status & Quote Manager:** Update status (`new` → `in_review` → `quoted` → `confirmed` → `closed`), quote amount, and internal notes.
  - **Reply Timeline:** Chronological history of all agency responses and notes.

## 6. API Routes

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/inquiries` | Public (rate-limited + honeypot) | Validate with Zod, save traveler inquiry, return `201` with `reference_code` |
| `POST` | `/api/admin/login` | Public | Verify admin credentials, set `HttpOnly` session cookie |
| `POST` | `/api/admin/logout` | Admin | Clear session cookie |
| `GET` | `/api/admin/inquiries` | Admin | List/search/filter inquiries + summary stats |
| `GET` | `/api/admin/inquiries/export` | Admin | Download filtered inquiries as UTF-8 CSV (formula-injection safe) |
| `GET` | `/api/admin/inquiries/[id]` | Admin | Fetch single inquiry + replies |
| `PATCH` | `/api/admin/inquiries/[id]` | Admin | Update status, quoted_amount, admin_notes |
| `DELETE` | `/api/admin/inquiries/[id]` | Admin | Delete spam/test inquiry |
| `POST` | `/api/admin/inquiries/[id]/reply` | Admin | Log reply (optionally send via Resend if configured) |

## 7. Visual Design & Mobile Experience

- **Color Palette (Tropical Ceylon):**
  - Primary Teal: `#0E4D54` (deep ocean / authority)
  - Primary Hover: `#09363B`
  - Warm Cinnamon Accent: `#C86D3B` (high-contrast CTAs)
  - Tea Emerald: `#2D6A4F` (nature / confirmed states)
  - Sand Canvas: `#FBF8F3` (warm editorial light background)
  - Card Surface: `#FFFFFF` with subtle `#E7DFD3` border
  - Charcoal Text: `#1A2426` / Muted `#566366`
- **Photography:** Custom-generated high-resolution Sri Lanka images saved locally in `public/images/` (hero Sigiriya sunrise, Ella Nine Arch Bridge, Mirissa coconut hill beach, Yala leopard safari, Kandy tea hills, Galle Dutch Fort lighthouse).
- **Mobile-First Requirements:**
  - Zero horizontal overflow at `375px` viewport width.
  - Slide-over accessible navigation drawer on mobile.
  - Sticky bottom action bar on public mobile screens (`Inquire Now` + `WhatsApp`).
  - Touch-friendly inputs (`min-height: 44px`, proper `inputMode="tel"`, `type="email"`, `autocomplete` attributes).
  - Admin inbox switches cleanly from table (`md+`) to cards (`< md`) so admins can respond from their phone comfortably.
- **Accessibility:**
  - Semantic HTML5 landmarks (`header`, `nav`, `main`, `footer`), skip-to-content link, visible `:focus-visible` rings, WCAG AA color contrast, proper `<label>`/`aria-describedby` error messages, and native `<dialog>` / `<details>` where applicable.

## 8. SEO Strategy

- Unique, keyword-targeted `<title>` and `<meta name="description">` on every page (e.g., *Sri Lanka Private Tours & Custom Travel Packages | Serendib Trails*, *Cultural Triangle 7-Day Tour | Sri Lanka Itinerary & Quote*).
- `metadataBase` driven by `NEXT_PUBLIC_SITE_URL` for absolute canonical URLs, OpenGraph, and Twitter Cards.
- JSON-LD structured data:
  - `TravelAgency` on `/`
  - `TouristTrip` + `Offer` + `BreadcrumbList` on `/tours/[slug]`
  - `TouristDestination` + `BreadcrumbList` on `/destinations/[slug]`
  - `FAQPage` on `/`
- Dynamic `sitemap.xml` covering all public pages, tours, and destinations; `robots.txt` blocking `/admin` and `/api`.
- Core Web Vitals optimization: `next/image` with explicit dimensions, `priority` on hero LCP image, `next/font` zero-CLS font loading, static pre-rendering (`generateStaticParams`) for all tour & destination pages.

## 9. Security & Error Handling

- Zod validation on every API route with structured `400` field error responses.
- Honeypot anti-spam field + in-memory per-IP rate limiting (10 submissions per 15 min) on `POST /api/inquiries`.
- Parameterized queries everywhere in both SQLite and PostgreSQL drivers (zero SQL string interpolation).
- Safe CSV export neutralizing formula injection (`=`, `+`, `-`, `@` prefix escaping).
- No sensitive stack traces leaked to client responses.
- Security headers in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`).
- Admin login uses `scrypt` + `timingSafeEqual` and refuses weak missing secrets in `NODE_ENV=production`.

## 10. Hosting & Deployment Readiness

- Includes `.env.example`, `db/schema.postgres.sql`, `db/seed-admin.mjs` (helper script to generate a salted password hash), and `DEPLOYMENT.md` with step-by-step instructions to host on **Vercel + Neon or Supabase PostgreSQL** (free tier) + custom domain + Google Search Console sitemap submission.

## 11. Testing & Verification Plan

1. **Automated Unit Tests (`node --test` / `tsx`):**
   - Zod inquiry validation (foreign & local traveler edge cases, invalid emails/dates, honeymoon/custom trip).
   - Reference code formatting, currency conversion (USD ↔ LKR), WhatsApp/mailto draft URL builders, CSV injection escaping.
   - Auth signing, expiration, tampering rejection, and password hashing verification.
   - SQLite repository CRUD lifecycle (`create`, `list` filters/search, `getById`, `update`, `addReply`, `getStats`, `delete`).
2. **Production Build Verification:**
   - `npm run lint` / `npx tsc --noEmit`
   - `npm run build` confirming all SSG tour/destination routes, `sitemap.xml`, `robots.txt`, and API routes compile cleanly.
3. **End-to-End Live Verification:**
   - Start local production server, submit both a **foreign** and **local** inquiry via browser/API, verify `/admin/login` blocks unauthorized access, sign in, inspect full traveler contact & trip details, update status, send/log a WhatsApp & Email reply, export CSV, and visually inspect desktop (`1440px`) + mobile (`390px`) layouts in the browser.
