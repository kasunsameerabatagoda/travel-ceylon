import test from "node:test";
import assert from "node:assert/strict";
import {
  formatReferenceCode,
  inquiryInputSchema,
  adminUpdateSchema,
  adminReplySchema,
} from "../src/lib/validation";

test("formatReferenceCode pads sequence to 4 digits", () => {
  assert.equal(formatReferenceCode(1, 2026), "ST-2026-0001");
  assert.equal(formatReferenceCode(42, 2027), "ST-2027-0042");
  assert.equal(formatReferenceCode(12345, 2026), "ST-2026-12345");
});

test("inquiryInputSchema accepts valid foreign traveler inquiry", () => {
  const parsed = inquiryInputSchema.safeParse({
    travelerType: "foreign",
    fullName: "Emma Carter",
    email: "Emma@Example.com",
    phoneWhatsapp: "+44 7700 900077",
    country: "United Kingdom",
    preferredContact: "whatsapp",
    tourSlug: "classic-sri-lanka-10-days",
    tourTitle: "Classic Sri Lanka Grand Loop — 10 Days",
    arrivalDate: "2027-02-10",
    departureDate: "2027-02-20",
    adults: 2,
    children: 0,
    pickupLocation: "Bandaranaike Airport (CMB)",
    accommodationTier: "boutique",
    transportType: "chauffeur_guide",
    destinations: ["Sigiriya", "Ella", "Mirissa"],
    budgetRange: "USD 2,000 – 3,500",
    currency: "USD",
    specialRequests: "Vegetarian meals please",
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.email, "emma@example.com");
    assert.equal(parsed.data.adults, 2);
  }
});

test("inquiryInputSchema accepts valid local traveler inquiry with flexible month", () => {
  const parsed = inquiryInputSchema.safeParse({
    travelerType: "local",
    fullName: "Kasun Perera",
    email: "kasun@example.lk",
    phoneWhatsapp: "+94 77 555 1234",
    country: "Sri Lanka",
    preferredContact: "phone",
    flexibleMonth: "April 2027 (Avurudu Week)",
    adults: 4,
    children: 2,
    pickupLocation: "Maharagama, Colombo",
    accommodationTier: "midrange",
    transportType: "van_driver",
    destinations: ["Nuwara Eliya"],
    budgetRange: "LKR 50,000 – 100,000",
    currency: "LKR",
  });
  assert.equal(parsed.success, true);
});

test("inquiryInputSchema rejects departure date earlier than arrival", () => {
  const parsed = inquiryInputSchema.safeParse({
    travelerType: "foreign",
    fullName: "Alex Brown",
    email: "alex@example.com",
    phoneWhatsapp: "+1 415 555 0199",
    country: "USA",
    preferredContact: "email",
    arrivalDate: "2027-03-15",
    departureDate: "2027-03-10",
    adults: 2,
    pickupLocation: "Colombo",
    accommodationTier: "midrange",
    transportType: "car_driver",
    budgetRange: "USD 1,000 – 2,000",
  });
  assert.equal(parsed.success, false);
});

test("inquiryInputSchema requires either arrivalDate or flexibleMonth", () => {
  const parsed = inquiryInputSchema.safeParse({
    travelerType: "foreign",
    fullName: "Alex Brown",
    email: "alex@example.com",
    phoneWhatsapp: "+1 415 555 0199",
    country: "USA",
    preferredContact: "email",
    adults: 2,
    pickupLocation: "Colombo",
    accommodationTier: "midrange",
    transportType: "car_driver",
    budgetRange: "USD 1,000 – 2,000",
  });
  assert.equal(parsed.success, false);
});

test("adminUpdateSchema and adminReplySchema validate payloads", () => {
  assert.equal(adminUpdateSchema.safeParse({}).success, false);
  assert.equal(
    adminUpdateSchema.safeParse({ status: "quoted", quotedAmount: "USD 1,450" }).success,
    true
  );
  assert.equal(
    adminReplySchema.safeParse({
      channel: "whatsapp",
      message: "Sent updated quote for your April trip.",
      newStatus: "quoted",
    }).success,
    true
  );
});
