import { describe, expect, it } from "vitest";
import {
  computeAvailability,
  computeFreshness,
  formatIST,
  leadSchema,
  licenceSchema,
  medicineSchema,
  parseExpiry,
  parseMoney,
  parseQuantity,
  pharmacyPublicUrl,
  slugify,
  suggestMapping,
} from "./index.js";

const DAY = 86400000;

describe("computeFreshness", () => {
  const now = new Date("2026-12-20T12:00:00Z");
  it("is NEVER without a publication", () => {
    expect(computeFreshness(null, now).state).toBe("NEVER");
  });
  it("is CURRENT within the first five days of a 7-day cycle", () => {
    const f = computeFreshness(new Date(now.getTime() - 2 * DAY), now);
    expect(f.state).toBe("CURRENT");
    expect(f.daysSince).toBe(2);
    expect(f.nextDueAt).toBe(new Date(now.getTime() + 5 * DAY).toISOString());
  });
  it("is DUE_SOON in the last two days", () => {
    expect(computeFreshness(new Date(now.getTime() - 6 * DAY), now).state).toBe("DUE_SOON");
  });
  it("is OVERDUE after seven days", () => {
    const f = computeFreshness(new Date(now.getTime() - 7 * DAY - 1000), now);
    expect(f.state).toBe("OVERDUE");
    expect(f.msUntilDue).toBeLessThan(0);
  });
  it("respects a custom cycle", () => {
    expect(computeFreshness(new Date(now.getTime() - 4 * DAY), now, 3, 1).state).toBe("OVERDUE");
  });
});

describe("formatting", () => {
  it("renders dates in Asia/Kolkata", () => {
    // 20:00 UTC is 01:30 next day IST
    expect(formatIST("2026-12-20T20:00:00Z", "date")).toBe("21 Dec 2026");
    expect(formatIST("2026-12-20T20:00:00Z", "datetime")).toMatch(/01:30/);
  });
});

describe("import parsing", () => {
  it("maps common billing export headings", () => {
    const m = suggestMapping(["Item Code", "Item Name", "Salt", "Company", "M.R.P", "Closing Stock", "Batch No", "Exp"]);
    expect(m).toMatchObject({
      sku: "Item Code",
      brandName: "Item Name",
      genericName: "Salt",
      manufacturer: "Company",
      mrp: "M.R.P",
      stockQuantity: "Closing Stock",
      batchNumber: "Batch No",
      expiryDate: "Exp",
    });
  });
  it("parses money safely", () => {
    expect(parseMoney("₹1,234.5")).toBe("1234.50");
    expect(parseMoney(25)).toBe("25.00");
    expect(parseMoney("-5")).toBeNull();
    expect(parseMoney("abc")).toBeNull();
  });
  it("parses quantities", () => {
    expect(parseQuantity("1,500")).toBe(1500);
    expect(parseQuantity("2.5")).toBeNull();
    expect(parseQuantity("-1")).toBeNull();
  });
  it("parses expiry formats", () => {
    expect(parseExpiry("03/2027")?.toISOString().slice(0, 10)).toBe("2027-03-31");
    expect(parseExpiry("31/12/2027")?.toISOString().slice(0, 10)).toBe("2027-12-31");
    expect(parseExpiry("Mar-27")?.toISOString().slice(0, 10)).toBe("2027-03-31");
    expect(parseExpiry("2027-06-15")?.toISOString().slice(0, 10)).toBe("2027-06-15");
    expect(parseExpiry("31/02/2027")).toBeNull();
  });
});

describe("misc", () => {
  it("slugifies", () => expect(slugify("Paracetamol 500 mg Tablet!")).toBe("paracetamol-500-mg-tablet"));
  it("computes availability", () => {
    expect(computeAvailability(0, 10)).toBe("OUT_OF_STOCK");
    expect(computeAvailability(5, 10)).toBe("LOW_STOCK");
    expect(computeAvailability(50, 10)).toBe("IN_STOCK");
  });
  it("builds public URL from configured base", () => {
    expect(pharmacyPublicUrl("https://pharmasetu.example/", "aarogya-medical-store")).toBe(
      "https://pharmasetu.example/p/aarogya-medical-store",
    );
  });
  it("validates medicine money as decimal strings", () => {
    const ok = medicineSchema.safeParse({ sku: "A-1", brandName: "Test", mrp: "25.5", stockQuantity: 3 });
    expect(ok.success && ok.data.mrp).toBe("25.5");
    const bad = medicineSchema.safeParse({ sku: "A-1", brandName: "Test", mrp: "25.555", stockQuantity: 3 });
    expect(bad.success).toBe(false);
  });
});

// Forms validate in the browser, then send the parsed output; the API validates it again.
// Each schema must therefore accept its own output (as it arrives after JSON serialisation).
describe("schemas accept their own serialised output", () => {
  const roundTrip = (schema: { parse: (v: unknown) => unknown; safeParse: (v: unknown) => { success: boolean } }, input: unknown) =>
    schema.safeParse(JSON.parse(JSON.stringify(schema.parse(input)))).success;

  it("lead form with optional fields left blank", () => {
    expect(roundTrip(leadSchema, { name: "Test Person", phone: "+91 90000 12345", email: "", pharmacyName: "", city: "", pharmacyType: null, message: "", website: "", consent: true })).toBe(true);
  });
  it("lead form requires explicit consent", () => {
    expect(leadSchema.safeParse({ name: "Test Person", phone: "+91 90000 12345" }).success).toBe(false);
    expect(leadSchema.safeParse({ name: "Test Person", phone: "+91 90000 12345", consent: false }).success).toBe(false);
  });
  it("medicine with optional prices omitted", () => {
    expect(roundTrip(medicineSchema, { sku: "A-1", brandName: "Test Item", mrp: "10", stockQuantity: 1 })).toBe(true);
  });
  it("licence with optional dates blank", () => {
    expect(roundTrip(licenceSchema, { licenceType: "RETAIL_DRUG_LICENCE", licenceNumber: "X-1", holderName: "Test Holder", premisesAddress: "Test address, Lucknow", issueDate: "", validUntil: "" })).toBe(true);
  });
});
