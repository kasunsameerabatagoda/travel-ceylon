import test from "node:test";
import assert from "node:assert/strict";
import { convertUsdToLkr, formatPrice } from "../src/lib/currency";
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  escapeCsvCell,
  REPLY_TEMPLATES,
} from "../src/lib/communication";

test("convertUsdToLkr converts and rounds to nearest 100 LKR", () => {
  assert.equal(convertUsdToLkr(100, 300), 30000);
  assert.equal(convertUsdToLkr(249, 305), 75900);
});

test("formatPrice formats USD and LKR cleanly", () => {
  assert.equal(formatPrice(890, "USD"), "$890");
  assert.equal(formatPrice(890, "LKR", 265000), "LKR 265,000");
});

test("buildWhatsAppUrl strips formatting and URL-encodes message", () => {
  const url = buildWhatsAppUrl("+94 77 123-4567", "Ayubowan! Quote for ST-2026-0001");
  assert.equal(
    url,
    "https://wa.me/94771234567?text=Ayubowan!%20Quote%20for%20ST-2026-0001"
  );
});

test("buildMailtoUrl encodes spaces as %20 and preserves recipient", () => {
  const url = buildMailtoUrl("guest@example.com", "Sri Lanka Trip", "Hello there");
  assert.equal(
    url,
    "mailto:guest@example.com?subject=Sri%20Lanka%20Trip&body=Hello%20there"
  );
});

test("buildTelUrl strips non-phone characters", () => {
  assert.equal(buildTelUrl("+44 (7700) 900-077"), "tel:+447700900077");
});

test("escapeCsvCell neutralizes formula injection and escapes quotes", () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell("+1234"), `"'+1234"`);
  assert.equal(escapeCsvCell("Colombo, Sri Lanka"), `"Colombo, Sri Lanka"`);
  assert.equal(escapeCsvCell(null), `""`);
});

test("REPLY_TEMPLATES populate reference code and traveler name", () => {
  const tpl = REPLY_TEMPLATES[1];
  const ctx = {
    fullName: "Emma Carter",
    referenceCode: "ST-2026-0007",
    tourTitle: "Cultural Triangle 7 Days",
    datesSummary: "12 Mar – 19 Mar 2027",
    travelersSummary: "2 Adults",
    quotedAmount: "USD 1,450",
  };
  assert.match(tpl.subject(ctx), /ST-2026-0007/);
  assert.match(tpl.body(ctx), /Emma Carter/);
  assert.match(tpl.body(ctx), /USD 1,450/);
});
