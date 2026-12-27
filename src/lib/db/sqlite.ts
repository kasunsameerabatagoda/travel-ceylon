import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { formatReferenceCode } from "../validation";
import type {
  AddReplyPayload,
  InquiryDetail,
  InquiryListFilters,
  InquiryRecord,
  InquiryReplyRecord,
  InquiryRepository,
  InquiryStats,
} from "./types";
import type { AdminUpdateInput, InquiryInput } from "../validation";

interface RawInquiryRow {
  id: number;
  reference_code: string;
  traveler_type: string;
  full_name: string;
  email: string;
  phone_whatsapp: string;
  country: string;
  preferred_contact: string;
  tour_slug: string | null;
  tour_title: string | null;
  arrival_date: string | null;
  departure_date: string | null;
  flexible_month: string | null;
  adults: number;
  children: number;
  pickup_location: string;
  accommodation_tier: string;
  transport_type: string;
  destinations_json: string;
  budget_range: string;
  currency: string;
  special_requests: string | null;
  status: string;
  quoted_amount: string | null;
  admin_notes: string | null;
  source_page: string | null;
  created_at: string;
  updated_at: string;
  reply_count?: number;
}

interface RawReplyRow {
  id: number;
  inquiry_id: number;
  channel: string;
  message: string;
  quoted_amount: string | null;
  sent_via_api: number;
  admin_email: string;
  created_at: string;
}

function safeParseDestinations(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function mapInquiry(row: RawInquiryRow): InquiryRecord {
  return {
    id: Number(row.id),
    referenceCode: row.reference_code,
    travelerType: row.traveler_type as InquiryRecord["travelerType"],
    fullName: row.full_name,
    email: row.email,
    phoneWhatsapp: row.phone_whatsapp,
    country: row.country,
    preferredContact: row.preferred_contact as InquiryRecord["preferredContact"],
    tourSlug: row.tour_slug,
    tourTitle: row.tour_title,
    arrivalDate: row.arrival_date,
    departureDate: row.departure_date,
    flexibleMonth: row.flexible_month,
    adults: Number(row.adults),
    children: Number(row.children),
    pickupLocation: row.pickup_location,
    accommodationTier: row.accommodation_tier as InquiryRecord["accommodationTier"],
    transportType: row.transport_type as InquiryRecord["transportType"],
    destinations: safeParseDestinations(row.destinations_json),
    budgetRange: row.budget_range,
    currency: row.currency as InquiryRecord["currency"],
    specialRequests: row.special_requests,
    status: row.status as InquiryRecord["status"],
    quotedAmount: row.quoted_amount,
    adminNotes: row.admin_notes,
    sourcePage: row.source_page,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    replyCount: row.reply_count !== undefined ? Number(row.reply_count) : undefined,
  };
}

function mapReply(row: RawReplyRow): InquiryReplyRecord {
  return {
    id: Number(row.id),
    inquiryId: Number(row.inquiry_id),
    channel: row.channel as InquiryReplyRecord["channel"],
    message: row.message,
    quotedAmount: row.quoted_amount,
    sentViaApi: Number(row.sent_via_api) === 1,
    adminEmail: row.admin_email,
    createdAt: row.created_at,
  };
}

const SCHEMA_SQL = `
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

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_replies_inquiry_id ON inquiry_replies(inquiry_id);
`;

export function createSqliteRepository(dbFilePath?: string): InquiryRepository {
  const resolvedPath =
    dbFilePath ||
    process.env.SQLITE_DB_PATH ||
    path.join(process.cwd(), "data", "serendib-trails.db");

  mkdirSync(path.dirname(resolvedPath), { recursive: true });
  const db = new DatabaseSync(resolvedPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA_SQL);

  return {
    async create(input: Omit<InquiryInput, "company_website">) {
      const now = new Date().toISOString();
      const tempRef = `TMP-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

      const insertStmt = db.prepare(`
        INSERT INTO inquiries (
          reference_code, traveler_type, full_name, email, phone_whatsapp,
          country, preferred_contact, tour_slug, tour_title, arrival_date,
          departure_date, flexible_month, adults, children, pickup_location,
          accommodation_tier, transport_type, destinations_json, budget_range,
          currency, special_requests, status, source_page, created_at, updated_at
        ) VALUES (
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, 'new', ?, ?, ?
        )
      `);

      const result = insertStmt.run(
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
        now
      );

      const id = Number(result.lastInsertRowid);
      const refCode = formatReferenceCode(id, new Date(now).getUTCFullYear());
      db.prepare("UPDATE inquiries SET reference_code = ? WHERE id = ?").run(refCode, id);

      const row = db
        .prepare("SELECT * FROM inquiries WHERE id = ?")
        .get(id) as unknown as RawInquiryRow;
      return mapInquiry(row);
    },

    async list(filters: InquiryListFilters = {}) {
      const clauses: string[] = [];
      const params: (string | number)[] = [];

      if (filters.status && filters.status !== "all") {
        clauses.push("i.status = ?");
        params.push(filters.status);
      }
      if (filters.travelerType && filters.travelerType !== "all") {
        clauses.push("i.traveler_type = ?");
        params.push(filters.travelerType);
      }
      if (filters.search && filters.search.trim().length > 0) {
        const term = `%${filters.search.trim().toLowerCase()}%`;
        clauses.push(`(
          LOWER(i.full_name) LIKE ? OR
          LOWER(i.email) LIKE ? OR
          LOWER(i.phone_whatsapp) LIKE ? OR
          LOWER(i.reference_code) LIKE ? OR
          LOWER(i.country) LIKE ? OR
          LOWER(COALESCE(i.tour_title, '')) LIKE ? OR
          LOWER(i.destinations_json) LIKE ?
        )`);
        params.push(term, term, term, term, term, term, term);
      }

      const whereSql = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const limit = Math.min(Math.max(filters.limit ?? 250, 1), 1000);

      const rows = db
        .prepare(
          `SELECT i.*, (SELECT COUNT(*) FROM inquiry_replies r WHERE r.inquiry_id = i.id) AS reply_count
           FROM inquiries i
           ${whereSql}
           ORDER BY i.created_at DESC, i.id DESC
           LIMIT ?`
        )
        .all(...params, limit) as unknown as RawInquiryRow[];

      return rows.map(mapInquiry);
    },

    async getById(id: number): Promise<InquiryDetail | null> {
      const row = db
        .prepare("SELECT * FROM inquiries WHERE id = ?")
        .get(id) as unknown as RawInquiryRow | undefined;
      if (!row) return null;

      const replyRows = db
        .prepare(
          "SELECT * FROM inquiry_replies WHERE inquiry_id = ? ORDER BY created_at DESC, id DESC"
        )
        .all(id) as unknown as RawReplyRow[];

      return {
        ...mapInquiry(row),
        replies: replyRows.map(mapReply),
      };
    },

    async update(id: number, patch: AdminUpdateInput) {
      const existing = db
        .prepare("SELECT id FROM inquiries WHERE id = ?")
        .get(id) as { id: number } | undefined;
      if (!existing) return null;

      const sets: string[] = [];
      const params: (string | number | null)[] = [];

      if (patch.status !== undefined) {
        sets.push("status = ?");
        params.push(patch.status);
      }
      if (patch.quotedAmount !== undefined) {
        sets.push("quoted_amount = ?");
        params.push(patch.quotedAmount && patch.quotedAmount.length > 0 ? patch.quotedAmount : null);
      }
      if (patch.adminNotes !== undefined) {
        sets.push("admin_notes = ?");
        params.push(patch.adminNotes && patch.adminNotes.length > 0 ? patch.adminNotes : null);
      }

      const now = new Date().toISOString();
      sets.push("updated_at = ?");
      params.push(now, id);

      db.prepare(`UPDATE inquiries SET ${sets.join(", ")} WHERE id = ?`).run(...params);

      const updated = db
        .prepare("SELECT * FROM inquiries WHERE id = ?")
        .get(id) as unknown as RawInquiryRow;
      return mapInquiry(updated);
    },

    async addReply(id: number, payload: AddReplyPayload) {
      const existing = db
        .prepare("SELECT id FROM inquiries WHERE id = ?")
        .get(id) as { id: number } | undefined;
      if (!existing) return null;

      const now = new Date().toISOString();
      const result = db
        .prepare(
          `INSERT INTO inquiry_replies (inquiry_id, channel, message, quoted_amount, sent_via_api, admin_email, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          id,
          payload.channel,
          payload.message,
          payload.quotedAmount ?? null,
          payload.sentViaApi ? 1 : 0,
          payload.adminEmail,
          now
        );

      const updateSets = ["updated_at = ?"];
      const updateParams: (string | number | null)[] = [now];
      if (payload.newStatus) {
        updateSets.push("status = ?");
        updateParams.push(payload.newStatus);
      }
      if (payload.quotedAmount) {
        updateSets.push("quoted_amount = ?");
        updateParams.push(payload.quotedAmount);
      }
      updateParams.push(id);
      db.prepare(`UPDATE inquiries SET ${updateSets.join(", ")} WHERE id = ?`).run(
        ...updateParams
      );

      const row = db
        .prepare("SELECT * FROM inquiry_replies WHERE id = ?")
        .get(Number(result.lastInsertRowid)) as unknown as RawReplyRow;
      return mapReply(row);
    },

    async delete(id: number) {
      const result = db.prepare("DELETE FROM inquiries WHERE id = ?").run(id);
      return Number(result.changes) > 0;
    },

    async getStats(): Promise<InquiryStats> {
      const row = db
        .prepare(`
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
        `)
        .get() as Record<string, number | null>;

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
