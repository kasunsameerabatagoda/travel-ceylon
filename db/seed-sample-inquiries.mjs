import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbPath =
  process.env.SQLITE_DB_PATH ||
  path.join(process.cwd(), "data", "serendib-trails.db");
mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference_code TEXT NOT NULL UNIQUE,
  traveler_type TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone_whatsapp TEXT NOT NULL,
  country TEXT NOT NULL,
  preferred_contact TEXT NOT NULL,
  tour_slug TEXT,
  tour_title TEXT,
  arrival_date TEXT,
  departure_date TEXT,
  flexible_month TEXT,
  adults INTEGER NOT NULL,
  children INTEGER NOT NULL DEFAULT 0,
  pickup_location TEXT NOT NULL,
  accommodation_tier TEXT NOT NULL,
  transport_type TEXT NOT NULL,
  destinations_json TEXT NOT NULL DEFAULT '[]',
  budget_range TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  special_requests TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  quoted_amount TEXT,
  admin_notes TEXT,
  source_page TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inquiry_replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inquiry_id INTEGER NOT NULL,
  channel TEXT NOT NULL,
  message TEXT NOT NULL,
  quoted_amount TEXT,
  sent_via_api INTEGER NOT NULL DEFAULT 0,
  admin_email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (inquiry_id) REFERENCES inquiries(id) ON DELETE CASCADE
);
`);

const existingCount = Number(
  db.prepare("SELECT COUNT(*) AS count FROM inquiries").get().count
);
if (existingCount > 0) {
  console.log(`Database already has ${existingCount} inquiries — skipping seed.`);
  process.exit(0);
}

const now = Date.now();
const samples = [
  {
    ref: "ST-2026-0001",
    type: "foreign",
    name: "Sophie Bennett",
    email: "sophie.bennett@example.co.uk",
    phone: "+44 7700 900123",
    country: "United Kingdom",
    pref: "whatsapp",
    tourSlug: "classic-sri-lanka-10-days",
    tourTitle: "Classic Sri Lanka Grand Loop — 10 Days",
    arrival: "2027-02-14",
    departure: "2027-02-24",
    flex: null,
    adults: 2,
    children: 0,
    pickup: "Bandaranaike Airport (CMB)",
    hotel: "boutique",
    transport: "chauffeur_guide",
    destinations: ["Sigiriya", "Kandy", "Ella", "Yala", "Mirissa", "Galle"],
    budget: "USD 2,000 – 3,500",
    currency: "USD",
    notes: "Celebrating our anniversary. Vegetarian breakfast options appreciated!",
    status: "new",
    quoted: null,
    adminNotes: null,
    source: "/tours/classic-sri-lanka-10-days",
    hoursAgo: 2,
  },
  {
    ref: "ST-2026-0002",
    type: "local",
    name: "Nadeesha Fernando",
    email: "nadeesha.f@example.lk",
    phone: "+94 77 456 7890",
    country: "Sri Lanka",
    pref: "whatsapp",
    tourSlug: "local-weekend-nuwara-eliya-3-days",
    tourTitle: "Local Weekend Getaway: Nuwara Eliya — 3 Days",
    arrival: "2027-01-15",
    departure: "2027-01-17",
    flex: null,
    adults: 4,
    children: 2,
    pickup: "Nawala, Colombo",
    hotel: "midrange",
    transport: "van_driver",
    destinations: ["Nuwara Eliya"],
    budget: "LKR 50,000 – 100,000",
    currency: "LKR",
    notes: "Prefer a spacious KDH van and a bungalow near Gregory Lake with parking.",
    status: "quoted",
    quoted: "LKR 74,000",
    adminNotes: "Sent bungalow availability options via WhatsApp.",
    source: "/tours/local-weekend-nuwara-eliya-3-days",
    hoursAgo: 18,
  },
  {
    ref: "ST-2026-0003",
    type: "foreign",
    name: "Markus Weber",
    email: "m.weber@example.de",
    phone: "+49 170 5550192",
    country: "Germany",
    pref: "email",
    tourSlug: "yala-wildlife-south-coast-5-days",
    tourTitle: "Yala Wildlife & Southern Coast Safari — 5 Days",
    arrival: "2027-03-04",
    departure: "2027-03-09",
    flex: null,
    adults: 2,
    children: 1,
    pickup: "Colombo Fort Hotel",
    hotel: "boutique",
    transport: "car_driver",
    destinations: ["Yala", "Mirissa", "Galle"],
    budget: "USD 1,000 – 2,000",
    currency: "USD",
    notes: "Child age 7 — please include booster seat if available.",
    status: "confirmed",
    quoted: "USD 1,580",
    adminNotes: "Deposit confirmed. Assigned driver: Chaminda.",
    source: "/inquire",
    hoursAgo: 72,
  },
];

const insert = db.prepare(`
  INSERT INTO inquiries (
    reference_code, traveler_type, full_name, email, phone_whatsapp,
    country, preferred_contact, tour_slug, tour_title, arrival_date,
    departure_date, flexible_month, adults, children, pickup_location,
    accommodation_tier, transport_type, destinations_json, budget_range,
    currency, special_requests, status, quoted_amount, admin_notes,
    source_page, created_at, updated_at
  ) VALUES (
    ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?,
    ?, ?, ?, ?,
    ?, ?, ?, ?, ?,
    ?, ?, ?
  )
`);

for (const s of samples) {
  const ts = new Date(now - s.hoursAgo * 3600 * 1000).toISOString();
  const res = insert.run(
    s.ref, s.type, s.name, s.email, s.phone,
    s.country, s.pref, s.tourSlug, s.tourTitle, s.arrival,
    s.departure, s.flex, s.adults, s.children, s.pickup,
    s.hotel, s.transport, JSON.stringify(s.destinations), s.budget,
    s.currency, s.notes, s.status, s.quoted, s.adminNotes,
    s.source, ts, ts
  );
  if (s.status === "quoted" || s.status === "confirmed") {
    db.prepare(`
      INSERT INTO inquiry_replies (inquiry_id, channel, message, quoted_amount, sent_via_api, admin_email, created_at)
      VALUES (?, ?, ?, ?, 0, 'admin@serendibtrails.lk', ?)
    `).run(
      Number(res.lastInsertRowid),
      s.pref,
      s.status === "quoted"
        ? "Shared KDH van + Lakeview Bungalow quote of LKR 74,000 for 3 days / 2 nights."
        : "Booking confirmed! Chauffeur-guide contact details will be emailed 48 hours prior.",
      s.quoted,
      new Date(now - (s.hoursAgo - 2) * 3600 * 1000).toISOString()
    );
  }
}

console.log(`Seeded ${samples.length} sample inquiries into ${dbPath}`);
