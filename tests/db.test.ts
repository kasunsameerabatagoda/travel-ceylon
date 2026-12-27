import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createSqliteRepository } from "../src/lib/db/sqlite";

test("SQLite repository supports full inquiry CRUD, filters, replies, stats, and cascade delete", async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "serendib-db-test-"));
  const dbPath = path.join(dir, "test.db");

  try {
    const repo = createSqliteRepository(dbPath);

    const foreign = await repo.create({
      travelerType: "foreign",
      fullName: "Hannah Moore",
      email: "hannah@example.co.uk",
      phoneWhatsapp: "+44 7700 900111",
      country: "United Kingdom",
      preferredContact: "whatsapp",
      tourSlug: "classic-sri-lanka-10-days",
      tourTitle: "Classic Sri Lanka Grand Loop — 10 Days",
      arrivalDate: "2027-02-01",
      departureDate: "2027-02-11",
      flexibleMonth: null,
      adults: 2,
      children: 0,
      pickupLocation: "Bandaranaike Airport (CMB)",
      accommodationTier: "boutique",
      transportType: "chauffeur_guide",
      destinations: ["Sigiriya", "Ella", "Mirissa"],
      budgetRange: "USD 2,000 – 3,500",
      currency: "USD",
      specialRequests: "Vegetarian meals",
      sourcePage: "/tours/classic-sri-lanka-10-days",
    });

    assert.match(foreign.referenceCode, /^ST-\d{4}-0001$/);
    assert.equal(foreign.status, "new");
    assert.deepEqual(foreign.destinations, ["Sigiriya", "Ella", "Mirissa"]);

    const local = await repo.create({
      travelerType: "local",
      fullName: "Dilshan Silva",
      email: "dilshan@example.lk",
      phoneWhatsapp: "+94 77 222 3344",
      country: "Sri Lanka",
      preferredContact: "phone",
      tourSlug: null,
      tourTitle: null,
      arrivalDate: null,
      departureDate: null,
      flexibleMonth: "April 2027",
      adults: 4,
      children: 2,
      pickupLocation: "Nugegoda, Colombo",
      accommodationTier: "midrange",
      transportType: "van_driver",
      destinations: ["Nuwara Eliya"],
      budgetRange: "LKR 50,000 – 100,000",
      currency: "LKR",
      specialRequests: null,
      sourcePage: "/inquire",
    });

    assert.match(local.referenceCode, /^ST-\d{4}-0002$/);

    const all = await repo.list();
    assert.equal(all.length, 2);

    const onlyLocal = await repo.list({ travelerType: "local" });
    assert.equal(onlyLocal.length, 1);
    assert.equal(onlyLocal[0].fullName, "Dilshan Silva");

    const searched = await repo.list({ search: "hannah" });
    assert.equal(searched.length, 1);
    assert.equal(searched[0].id, foreign.id);

    const updated = await repo.update(foreign.id, {
      status: "in_review",
      adminNotes: "Checking boutique villa rooms.",
    });
    assert.equal(updated?.status, "in_review");
    assert.equal(updated?.adminNotes, "Checking boutique villa rooms.");

    const reply = await repo.addReply(foreign.id, {
      channel: "whatsapp",
      message: "Quoted USD 2,480 for 10 days.",
      quotedAmount: "USD 2,480",
      sentViaApi: false,
      adminEmail: "admin@serendibtrails.lk",
      newStatus: "quoted",
    });
    assert.ok(reply);

    const detail = await repo.getById(foreign.id);
    assert.ok(detail);
    assert.equal(detail.status, "quoted");
    assert.equal(detail.quotedAmount, "USD 2,480");
    assert.equal(detail.replies.length, 1);

    const stats = await repo.getStats();
    assert.equal(stats.total, 2);
    assert.equal(stats.newCount, 1);
    assert.equal(stats.quotedCount, 1);
    assert.equal(stats.foreignCount, 1);
    assert.equal(stats.localCount, 1);

    const deleted = await repo.delete(foreign.id);
    assert.equal(deleted, true);
    assert.equal(await repo.getById(foreign.id), null);
  } finally {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // Windows may momentarily hold SQLite WAL handle after GC; ignore cleanup warning
    }
  }
});
