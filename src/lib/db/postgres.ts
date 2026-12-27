import { Pool } from "pg";
import { formatReferenceCode } from "../validation";
import type { AdminUpdateInput, InquiryInput } from "../validation";
import type {
  AddReplyPayload,
  InquiryDetail,
  InquiryListFilters,
  InquiryRecord,
  InquiryReplyRecord,
  InquiryRepository,
  InquiryStats,
} from "./types";

const PG_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS inquiries (
  id SERIAL PRIMARY KEY,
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inquiry_replies (
  id SERIAL PRIMARY KEY,
  inquiry_id INTEGER NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  message TEXT NOT NULL,
  quoted_amount TEXT,
  sent_via_api INTEGER NOT NULL DEFAULT 0,
  admin_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_replies_inquiry_id ON inquiry_replies(inquiry_id);
`;

function safeParseDestinations(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? new Date().toISOString());
}

function mapInquiry(row: Record<string, unknown>): InquiryRecord {
  return {
    id: Number(row.id),
    referenceCode: String(row.reference_code),
    travelerType: row.traveler_type as InquiryRecord["travelerType"],
    fullName: String(row.full_name),
    email: String(row.email),
    phoneWhatsapp: String(row.phone_whatsapp),
    country: String(row.country),
    preferredContact: row.preferred_contact as InquiryRecord["preferredContact"],
    tourSlug: (row.tour_slug as string | null) ?? null,
    tourTitle: (row.tour_title as string | null) ?? null,
    arrivalDate: (row.arrival_date as string | null) ?? null,
    departureDate: (row.departure_date as string | null) ?? null,
    flexibleMonth: (row.flexible_month as string | null) ?? null,
    adults: Number(row.adults),
    children: Number(row.children),
    pickupLocation: String(row.pickup_location),
    accommodationTier: row.accommodation_tier as InquiryRecord["accommodationTier"],
    transportType: row.transport_type as InquiryRecord["transportType"],
    destinations: safeParseDestinations(String(row.destinations_json ?? "[]")),
    budgetRange: String(row.budget_range),
    currency: row.currency as InquiryRecord["currency"],
    specialRequests: (row.special_requests as string | null) ?? null,
    status: row.status as InquiryRecord["status"],
    quotedAmount: (row.quoted_amount as string | null) ?? null,
    adminNotes: (row.admin_notes as string | null) ?? null,
    sourcePage: (row.source_page as string | null) ?? null,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    replyCount:
      row.reply_count !== undefined ? Number(row.reply_count) : undefined,
  };
}

function mapReply(row: Record<string, unknown>): InquiryReplyRecord {
  return {
    id: Number(row.id),
    inquiryId: Number(row.inquiry_id),
    channel: row.channel as InquiryReplyRecord["channel"],
    message: String(row.message),
    quotedAmount: (row.quoted_amount as string | null) ?? null,
    sentViaApi: Number(row.sent_via_api) === 1,
    adminEmail: String(row.admin_email),
    createdAt: toIso(row.created_at),
  };
}

export async function createPostgresRepository(
  connectionString: string
): Promise<InquiryRepository> {
  const pool = new Pool({
    connectionString,
    ssl:
      connectionString.includes("localhost") || connectionString.includes("127.0.0.1")
        ? false
        : { rejectUnauthorized: false },
  });

  await pool.query(PG_SCHEMA_SQL);

  return {
    async create(input: Omit<InquiryInput, "company_website">) {
      const now = new Date().toISOString();
      const tempRef = `TMP-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

      const inserted = await pool.query(
        `INSERT INTO inquiries (
          reference_code, traveler_type, full_name, email, phone_whatsapp,
          country, preferred_contact, tour_slug, tour_title, arrival_date,
          departure_date, flexible_month, adults, children, pickup_location,
          accommodation_tier, transport_type, destinations_json, budget_range,
          currency, special_requests, status, source_page, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15,
          $16, $17, $18, $19,
          $20, $21, 'new', $22, $23, $24
        ) RETURNING id`,
        [
          tempRef,
          input.travelerType,
          input.fullName,
          input.email,
          input.phoneWhatsapp,
          input.country,
          input.preferredContact,
          input.tourSlug ?? null,
          input.tourTitle ?? null,
          input.arrivalDate ?? null,
          input.departureDate ?? null,
          input.flexibleMonth ?? null,
          input.adults,
          input.children ?? 0,
          input.pickupLocation,
          input.accommodationTier,
          input.transportType,
          JSON.stringify(input.destinations ?? []),
          input.budgetRange,
          input.currency,
          input.specialRequests ?? null,
          input.sourcePage ?? null,
          now,
          now,
        ]
      );

      const id = Number(inserted.rows[0].id);
      const refCode = formatReferenceCode(id, new Date(now).getUTCFullYear());
      const updated = await pool.query(
        "UPDATE inquiries SET reference_code = $1 WHERE id = $2 RETURNING *",
        [refCode, id]
      );
      return mapInquiry(updated.rows[0]);
    },

    async list(filters: InquiryListFilters = {}) {
      const clauses: string[] = [];
      const params: unknown[] = [];

      if (filters.status && filters.status !== "all") {
        params.push(filters.status);
        clauses.push(`i.status = $${params.length}`);
      }
      if (filters.travelerType && filters.travelerType !== "all") {
        params.push(filters.travelerType);
        clauses.push(`i.traveler_type = $${params.length}`);
      }
      if (filters.search && filters.search.trim().length > 0) {
        params.push(`%${filters.search.trim().toLowerCase()}%`);
        const p = `$${params.length}`;
        clauses.push(`(
          LOWER(i.full_name) LIKE ${p} OR
          LOWER(i.email) LIKE ${p} OR
          LOWER(i.phone_whatsapp) LIKE ${p} OR
          LOWER(i.reference_code) LIKE ${p} OR
          LOWER(i.country) LIKE ${p} OR
          LOWER(COALESCE(i.tour_title, '')) LIKE ${p} OR
          LOWER(i.destinations_json) LIKE ${p}
        )`);
      }

      const whereSql = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const limit = Math.min(Math.max(filters.limit ?? 250, 1), 1000);
      params.push(limit);

      const res = await pool.query(
        `SELECT i.*, (SELECT COUNT(*) FROM inquiry_replies r WHERE r.inquiry_id = i.id) AS reply_count
         FROM inquiries i
         ${whereSql}
         ORDER BY i.created_at DESC, i.id DESC
         LIMIT $${params.length}`,
        params
      );
      return res.rows.map(mapInquiry);
    },

    async getById(id: number): Promise<InquiryDetail | null> {
      const res = await pool.query("SELECT * FROM inquiries WHERE id = $1", [id]);
      if (res.rowCount === 0) return null;

      const replyRes = await pool.query(
        "SELECT * FROM inquiry_replies WHERE inquiry_id = $1 ORDER BY created_at DESC, id DESC",
        [id]
      );
      return {
        ...mapInquiry(res.rows[0]),
        replies: replyRes.rows.map(mapReply),
      };
    },

    async update(id: number, patch: AdminUpdateInput) {
      const sets: string[] = [];
      const params: unknown[] = [];

      if (patch.status !== undefined) {
        params.push(patch.status);
        sets.push(`status = $${params.length}`);
      }
      if (patch.quotedAmount !== undefined) {
        params.push(patch.quotedAmount && patch.quotedAmount.length > 0 ? patch.quotedAmount : null);
        sets.push(`quoted_amount = $${params.length}`);
      }
      if (patch.adminNotes !== undefined) {
        params.push(patch.adminNotes && patch.adminNotes.length > 0 ? patch.adminNotes : null);
        sets.push(`admin_notes = $${params.length}`);
      }

      params.push(new Date().toISOString());
      sets.push(`updated_at = $${params.length}`);
      params.push(id);

      const res = await pool.query(
        `UPDATE inquiries SET ${sets.join(", ")} WHERE id = $${params.length} RETURNING *`,
        params
      );
      if (res.rowCount === 0) return null;
      return mapInquiry(res.rows[0]);
    },

    async addReply(id: number, payload: AddReplyPayload) {
      const exists = await pool.query("SELECT id FROM inquiries WHERE id = $1", [id]);
      if (exists.rowCount === 0) return null;

      const now = new Date().toISOString();
      const inserted = await pool.query(
        `INSERT INTO inquiry_replies (inquiry_id, channel, message, quoted_amount, sent_via_api, admin_email, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [
          id,
          payload.channel,
          payload.message,
          payload.quotedAmount ?? null,
          payload.sentViaApi ? 1 : 0,
          payload.adminEmail,
          now,
        ]
      );

      const sets = ["updated_at = $1"];
      const params: unknown[] = [now];
      if (payload.newStatus) {
        params.push(payload.newStatus);
        sets.push(`status = $${params.length}`);
      }
      if (payload.quotedAmount) {
        params.push(payload.quotedAmount);
        sets.push(`quoted_amount = $${params.length}`);
      }
      params.push(id);
      await pool.query(
        `UPDATE inquiries SET ${sets.join(", ")} WHERE id = $${params.length}`,
        params
      );

      return mapReply(inserted.rows[0]);
    },

    async delete(id: number) {
      const res = await pool.query("DELETE FROM inquiries WHERE id = $1", [id]);
      return (res.rowCount ?? 0) > 0;
    },

    async getStats(): Promise<InquiryStats> {
      const res = await pool.query(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_count,
          SUM(CASE WHEN status = 'in_review' THEN 1 ELSE 0 END) AS in_review_count,
          SUM(CASE WHEN status = 'quoted' THEN 1 ELSE 0 END) AS quoted_count,
          SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed_count,
          SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed_count,
          SUM(CASE WHEN traveler_type = 'foreign' THEN 1 ELSE 0 END) AS foreign_count,
          SUM(CASE WHEN traveler_type = 'local' THEN 1 ELSE 0 END) AS local_count
        FROM inquiries
      `);
      const row = res.rows[0] ?? {};
      return {
        total: Number(row.total ?? 0),
        newCount: Number(row.new_count ?? 0),
        inReviewCount: Number(row.in_review_count ?? 0),
        quotedCount: Number(row.quoted_count ?? 0),
        confirmedCount: Number(row.confirmed_count ?? 0),
        closedCount: Number(row.closed_count ?? 0),
        foreignCount: Number(row.foreign_count ?? 0),
        localCount: Number(row.local_count ?? 0),
      };
    },
  };
}
