# Serendib Trails — Sri Lanka Travel Booking & Inquiry Web App

A mobile-first, SEO-optimized Sri Lankan travel booking and inquiry web application supporting **both foreign (USD) and local Sri Lankan (LKR) travelers**, complete with a secure **Admin Dashboard** to check inquiries and respond via **WhatsApp, Email, or Phone**.

## Features

- **SEO-Optimized Public Pages:** Home (`/`), filterable Tour Packages (`/tours`, `/tours/[slug]`), Sri Lanka Destination Guides (`/destinations`, `/destinations/[slug]`), Dedicated Inquiry Form (`/inquire`), Privacy (`/privacy`), dynamic `sitemap.xml`, `robots.txt`, OpenGraph tags, and JSON-LD structured data (`TravelAgency`, `TouristTrip`, `TouristDestination`, `FAQPage`, `BreadcrumbList`).
- **Dual Traveler Support:** Global `USD ($)` / `LKR (Rs.)` switcher plus traveler-type-aware `/inquire` form capturing contact details and trip requirements (dates or flexible month, party size, pickup location, accommodation tier, transport, destinations, budget, special requests).
- **Mobile-First Experience:** Responsive drawer navigation, sticky mobile `WhatsApp` + `Inquire Now` action bar, touch-friendly controls, and mobile-optimized admin cards.
- **Admin Portal (`/admin`):** Salted `scrypt` + HMAC-signed `HttpOnly` cookie auth, KPI stats, live search & filters, CSV export, reply templates, one-click WhatsApp / Email / Call actions, optional Resend API email dispatch, and reply timeline.
- **Zero-Setup Local DB → Production Postgres:** Uses Node 24's built-in `node:sqlite` locally and switches automatically to PostgreSQL (`pg`) when `DATABASE_URL` is configured.

## Quick Start (Local)

```bash
npm install
npm run seed:sample     # Optional: load 3 sample foreign/local inquiries
npm run dev             # Open http://localhost:3000
```

- Public site: `http://localhost:3000`
- Inquiry form: `http://localhost:3000/inquire`
- Admin dashboard: `http://localhost:3000/admin` (local dev default: `admin@serendibtrails.lk` / `SerendibAdmin!2026`)

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start local development server |
| `npm test` | Run unit & SQLite integration tests |
| `npm run lint` | Run TypeScript strict type-check (`tsc --noEmit`) |
| `npm run build` | Build production bundle |
| `npm run seed:admin -- "Pass!"` | Generate hashed admin password & session secret |
| `npm run seed:sample` | Seed sample foreign & local inquiries locally |

See [DEPLOYMENT.md](DEPLOYMENT.md) for live hosting on Vercel + Neon/Supabase PostgreSQL.
