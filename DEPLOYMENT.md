# Hosting & Deployment Guide — Serendib Trails

Deploy **Serendib Trails** live on free tiers with **Vercel** (Next.js SSR + Edge CDN + automatic HTTPS) and **Neon** or **Supabase** (managed PostgreSQL).

## Step 1: Customize Your Brand & Contact Details

Edit one file: [`src/lib/site-config.ts`](src/lib/site-config.ts)
- `brandName` — your travel agency name
- `siteUrl` — your live domain (e.g., `https://ceylonjourneys.lk`)
- `contact.whatsappNumber` — digits with country code, no `+` (e.g., `94771234567`)
- `contact.phoneDisplay`, `contact.phoneHref`, `contact.email`, `contact.address`

## Step 2: Create a Free PostgreSQL Database

Choose either **Neon** (recommended for Vercel) or **Supabase**:
1. Create a free account and a new PostgreSQL project (Singapore region `ap-southeast-1` is fastest for Sri Lanka!).
2. Copy the pooled connection string (`postgresql://...`).
3. *(Optional)* Run [`db/schema.postgres.sql`](db/schema.postgres.sql) in the SQL editor. The app also auto-creates both tables on first request.

## Step 3: Generate Admin Login Credentials

Run locally:
```bash
npm run seed:admin -- "YourStrongPassword123!"
```
Copy the printed `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `SESSION_SECRET`.

## Step 4: Push to GitHub & Deploy on Vercel

1. Push this repository to GitHub (`.gitignore` already excludes `.env.local` and `data/*.db`).
2. In **Vercel**, click **Add New → Project** and import your GitHub repository.
3. Add these **Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL` = `https://your-vercel-or-custom-domain.com`
   - `DATABASE_URL` = your Neon/Supabase PostgreSQL connection string
   - `ADMIN_EMAIL` = `admin@yourdomain.com`
   - `ADMIN_PASSWORD_HASH` = output from Step 3
   - `SESSION_SECRET` = output from Step 3
   - *(Optional)* `RESEND_API_KEY` and `RESEND_FROM_EMAIL` for direct in-dashboard email sending
4. Click **Deploy**.

## Step 5: Connect Custom Domain & Google Search Console (SEO)

1. In Vercel → **Settings → Domains**, attach your `.lk` or `.com` domain (HTTPS SSL is provisioned automatically).
2. Verify your domain in **Google Search Console** (`https://search.google.com/search-console`).
3. Submit your dynamic sitemap:
   - `https://your-domain.com/sitemap.xml`
4. Verify your `/api/health` endpoint returns `{ "status": "ok", "database": "postgresql" }`.
5. Test submitting an inquiry on mobile, then log in to `/admin` on your phone to confirm WhatsApp/Email reply buttons work smoothly!
