-- Serendib Trails — PostgreSQL Schema (Neon / Supabase / Vercel Postgres)
-- The app also auto-creates these tables on first connection.

CREATE TABLE IF NOT EXISTS inquiries (
  id SERIAL PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  traveler_type TEXT NOT NULL CHECK (traveler_type IN ('foreign', 'local')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone_whatsapp TEXT NOT NULL,
  country TEXT NOT NULL,
  preferred_contact TEXT NOT NULL CHECK (preferred_contact IN ('whatsapp', 'email', 'phone')),
  tour_slug TEXT,
  tour_title TEXT,
  arrival_date TEXT,
  departure_date TEXT,
  flexible_month TEXT,
  adults INTEGER NOT NULL,
  children INTEGER NOT NULL DEFAULT 0,
  pickup_location TEXT NOT NULL,
  accommodation_tier TEXT NOT NULL CHECK (accommodation_tier IN ('budget', 'midrange', 'boutique', 'luxury')),
  transport_type TEXT NOT NULL CHECK (transport_type IN ('car_driver', 'van_driver', 'chauffeur_guide', 'self_arrange')),
  destinations_json TEXT NOT NULL DEFAULT '[]',
  budget_range TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'LKR')),
  special_requests TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'quoted', 'confirmed', 'closed')),
  quoted_amount TEXT,
  admin_notes TEXT,
  source_page TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inquiry_replies (
  id SERIAL PRIMARY KEY,
  inquiry_id INTEGER NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'email', 'phone', 'note')),
  message TEXT NOT NULL,
  quoted_amount TEXT,
  sent_via_api INTEGER NOT NULL DEFAULT 0,
  admin_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_replies_inquiry_id ON inquiry_replies(inquiry_id);
