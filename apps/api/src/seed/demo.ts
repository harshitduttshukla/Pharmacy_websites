import { ALL_PERMISSIONS, computeAvailability, PERMISSIONS, ROLE_PERMISSIONS, slugify, type TenantType } from "@pharmasetu/shared";
import PDFDocument from "pdfkit";
import type { Prisma, PrismaClient } from "../generated/prisma/client.js";
import { storage } from "../lib/storage.js";
import { hashPassword } from "../services/auth.service.js";
import { toSnapshotItem } from "../services/publication.service.js";
import { DEFAULT_CHECKLIST } from "../services/readiness.service.js";
import { aarogyaLogoSvg, avatarSvg, coverSvg, logoSvg } from "./assets.js";
import { CATALOG, DEVICE_MAKERS, MANUFACTURERS, pct, rng, type CatalogItem } from "./catalog.js";

const DAY = 86_400_000;

/** Demo credentials live ONLY in the seed (never in authentication logic). */
export const DEMO_ACCOUNTS = {
  admin: { email: "admin@pharmasetu.example", password: "DemoAdmin@2026!", name: "Platform Admin (Demo)" },
  owner: { email: "owner@aarogya.example", password: "DemoOwner@2026!", name: "Demo Pharmacy Owner" },
  staff: { email: "staff@aarogya.example", password: "DemoStaff@2026!", name: "Demo Staff Member" },
  hospital: { email: "owner@citycare.example", password: "DemoHospital@2026!", name: "Demo Hospital Pharmacy Owner" },
} as const;

export const DEMO_SLUGS = ["aarogya-medical-store", "citycare-hospital-pharmacy"] as const;

// ── Base reference data (safe for every environment) ────────────────────────
export async function seedBase(prisma: PrismaClient) {
  for (const [key, description] of Object.entries(PERMISSIONS)) {
    await prisma.permission.upsert({ where: { key }, create: { key, description }, update: { description } });
  }
  for (const [key, perms] of Object.entries(ROLE_PERMISSIONS)) {
    const permissions = await prisma.permission.findMany({ where: { key: { in: perms } } });
    await prisma.role.upsert({
      where: { key },
      create: { key, name: key === "OWNER" ? "Pharmacy Owner" : "Pharmacy Staff", permissions: { connect: permissions.map((p) => ({ id: p.id })) } },
      update: { permissions: { set: permissions.map((p) => ({ id: p.id })) } },
    });
  }
  void ALL_PERMISSIONS;

  const plans = [
    { key: "RETAIL_STARTER", name: "Retail Starter", description: "Single retail medical store: public website, weekly stock publishing, QR poster.", priceMonthlyInr: "499.00", priceYearlyInr: "4999.00", maxMedicines: 1000, maxStaff: 1, maxBranches: 1, features: ["excel_import", "price_lists", "staff_accounts"], sortOrder: 1 },
    { key: "RETAIL_PRO", name: "Retail Professional", description: "Larger catalogues, more staff, custom domain readiness and priority onboarding.", priceMonthlyInr: "999.00", priceYearlyInr: "9999.00", maxMedicines: 5000, maxStaff: 5, maxBranches: 1, features: ["excel_import", "price_lists", "staff_accounts", "custom_domain"], sortOrder: 2 },
    { key: "HOSPITAL", name: "Hospital Pharmacy", description: "Hospital & inpatient pharmacies with PTR/PTC price disclosure and medical devices.", priceMonthlyInr: "2499.00", priceYearlyInr: "24999.00", maxMedicines: 20000, maxStaff: 15, maxBranches: 1, features: ["excel_import", "price_lists", "staff_accounts", "hospital_mode", "custom_domain"], sortOrder: 3 },
    { key: "MULTI_BRANCH", name: "Multi-Branch", description: "Pharmacy chains: multiple branches, central oversight and onboarding support.", priceMonthlyInr: "4999.00", priceYearlyInr: "49999.00", maxMedicines: 50000, maxStaff: 50, maxBranches: 10, features: ["excel_import", "price_lists", "staff_accounts", "hospital_mode", "custom_domain", "multi_branch"], sortOrder: 4 },
  ];
  for (const p of plans) await prisma.subscriptionPlan.upsert({ where: { key: p.key }, create: p, update: {} });

  for (const [i, item] of DEFAULT_CHECKLIST.entries()) {
    await prisma.complianceChecklistItem.upsert({
      where: { key: item.key },
      create: { ...item, sortOrder: i },
      update: { appliesTo: item.appliesTo, sortOrder: i },
    });
  }
}

// ── Demo tenants ───────────────────────────────────────────────────────────
export interface TenantSpec {
  slug: string;
  name: string;
  type: TenantType;
  initials: string;
  primary: string;
  secondary: string;
  seed: number;
  ownerKey: "owner" | "hospital";
  licences: { licenceType: string; licenceNumber: string }[];
  pharmacist: { fullName: string; registrationNumber: string; qualification: string; variant: "a" | "b" };
  heroHeading: string;
  heroHeadingHi: string;
  heroDescription: string;
  heroDescriptionHi: string;
  about: string;
  aboutHi: string;
  phone: string;
  city: string;
  theme: "classic" | "modern" | "premium" | "hospital";
  tagline: string;
  taglineHi: string;
  /** Static, AI-generated illustrative photographs shipped with the web app (public/images/pharmasetu). */
  coverPhoto: string;
  gallery: { file: string; caption: string; captionHi: string }[];
  items: CatalogItem[];
  /** Days ago for each historical publication (oldest first). The last one is the current public snapshot. */
  publicationsDaysAgo: number[];
  showStockQuantity: boolean;
  hospital: boolean;
  planKey: string;
}

const HOSPITAL_CATEGORIES = new Set(["Antibiotics", "First Aid", "Medical Devices", "Respiratory Care", "Heart & Blood Pressure"]);

export function demoSpecs(): TenantSpec[] {
  return [
    {
      slug: "aarogya-medical-store",
      name: "Aarogya Medical Store",
      type: "RETAIL",
      initials: "AMS",
      primary: "#0E5A52",
      secondary: "#1F2D2A",
      seed: 20261001,
      ownerKey: "owner",
      licences: [
        { licenceType: "FORM_20", licenceNumber: "DEMO-UP-20-0001" },
        { licenceType: "FORM_21", licenceNumber: "DEMO-UP-21-0001" },
      ],
      pharmacist: { fullName: "Demo Pharmacist A", registrationNumber: "DEMO-PHARM-0001", qualification: "D.Pharm (demo record)", variant: "a" },
      heroHeading: "Your neighbourhood pharmacy near the ghats",
      heroHeadingHi: "घाटों के पास, आपकी अपनी पड़ोस की फार्मेसी",
      heroDescription: "Check which medicines we have, our licence details and our registered pharmacist before you visit. Our stock list is published every week.",
      heroDescriptionHi: "आने से पहले देखें कि कौन-सी दवाएं उपलब्ध हैं, हमारा लाइसेंस और हमारे पंजीकृत फार्मासिस्ट। हमारी स्टॉक सूची हर हफ़्ते प्रकाशित होती है।",
      about: "Aarogya Medical Store is a FICTIONAL demonstration pharmacy created to showcase the PharmaSetu platform. It does not exist, and its licences, pharmacist, address, prices and stock are invented.",
      aboutHi: "आरोग्य मेडिकल स्टोर PharmaSetu प्लेटफ़ॉर्म दिखाने के लिए बनाई गई एक काल्पनिक डेमो फार्मेसी है। इसके लाइसेंस, फार्मासिस्ट, पता, मूल्य और स्टॉक सभी काल्पनिक हैं।",
      phone: "+91 90000 00001",
      city: "Varanasi",
      theme: "classic",
      tagline: "Medicines and everyday healthcare · Varanasi",
      taglineHi: "दवाइयां और रोज़मर्रा की स्वास्थ्य ज़रूरतें · वाराणसी",
      coverPhoto: "/images/pharmasetu/storefront-varanasi.webp",
      gallery: [
        { file: "store-interior.webp", caption: "Inside the store", captionHi: "दुकान के अंदर" },
        { file: "shelves-closeup.webp", caption: "Medicine shelves", captionHi: "दवाओं की अलमारियां" },
        { file: "storefront-varanasi.webp", caption: "Shop front", captionHi: "दुकान का सामने का हिस्सा" },
      ],
      items: CATALOG.filter((i) => !i.hospitalOnly),
      publicationsDaysAgo: [24, 17, 10, 3],
      showStockQuantity: true,
      hospital: false,
      planKey: "RETAIL_PRO",
    },
    {
      slug: "citycare-hospital-pharmacy",
      name: "CityCare Hospital Pharmacy",
      type: "HOSPITAL",
      initials: "CCH",
      primary: "#0B6E99",
      secondary: "#123047",
      seed: 20261124,
      ownerKey: "hospital",
      licences: [{ licenceType: "HOSPITAL", licenceNumber: "DEMO-UP-HOSP-0002" }],
      pharmacist: { fullName: "Demo Pharmacist B", registrationNumber: "DEMO-PHARM-0002", qualification: "B.Pharm (demo record)", variant: "b" },
      heroHeading: "Hospital pharmacy price & stock disclosure",
      heroHeadingHi: "अस्पताल फार्मेसी मूल्य एवं स्टॉक प्रकटीकरण",
      heroDescription: "Brand, generic, manufacturer, PTR and PTC for medicines and medical devices dispensed by our inpatient pharmacy.",
      heroDescriptionHi: "हमारी इनपेशेंट फार्मेसी द्वारा दी जाने वाली दवाओं और चिकित्सा उपकरणों के ब्रांड, जेनेरिक, निर्माता, PTR और PTC।",
      about: "CityCare Hospital Pharmacy is a FICTIONAL demonstration hospital pharmacy for the PharmaSetu platform. All names, licence numbers, prices and stock shown are invented.",
      aboutHi: "सिटीकेयर हॉस्पिटल फार्मेसी PharmaSetu प्लेटफ़ॉर्म की एक काल्पनिक डेमो अस्पताल फार्मेसी है। दिखाए गए सभी नाम, लाइसेंस नंबर, मूल्य और स्टॉक काल्पनिक हैं।",
      phone: "+91 90000 00002",
      city: "Lucknow",
      theme: "hospital",
      tagline: "Inpatient pharmacy · price and stock disclosure",
      taglineHi: "इनपेशेंट फार्मेसी · मूल्य और स्टॉक प्रकटीकरण",
      coverPhoto: "/images/pharmasetu/hospital-pharmacy.webp",
      gallery: [{ file: "hospital-pharmacy.webp", caption: "Dispensing counter", captionHi: "दवा वितरण काउंटर" }],
      items: CATALOG.filter((i) => i.hospitalOnly || i.hospitalToo || HOSPITAL_CATEGORIES.has(i.category)),
      publicationsDaysAgo: [22, 15, 8],
      showStockQuantity: false,
      hospital: true,
      planKey: "HOSPITAL",
    },
  ];
}

async function samplePriceListPdf(title: string, manufacturer: string, rows: { name: string; pack: string; mrp: string; ptr: string }[]) {
  const doc = new PDFDocument({ size: "A4", margin: 48 });
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((r) => doc.on("end", () => r(Buffer.concat(chunks))));
  doc.rect(0, 0, doc.page.width, 30).fill("#FFF7E6");
  doc.fillColor("#8A5A00").font("Helvetica-Bold").fontSize(10).text("FICTIONAL DEMONSTRATION DOCUMENT — NOT A REAL MANUFACTURER PRICE LIST", 48, 10);
  doc.moveDown(2).fillColor("#123047").font("Helvetica-Bold").fontSize(18).text(title, 48, 50);
  doc.font("Helvetica").fontSize(11).fillColor("#475569").text(`Manufacturer: ${manufacturer}`).text("Prices are invented examples for software demonstration only.");
  doc.moveDown();
  let y = doc.y + 6;
  const cols = [48, 300, 400, 480];
  doc.font("Helvetica-Bold").fontSize(10).fillColor("#123047");
  ["Product", "Pack", "PTR (₹)", "MRP (₹)"].forEach((h, i) => doc.text(h.replace("₹", "Rs."), cols[i]!, y));
  y += 18;
  doc.font("Helvetica").fillColor("#1f2937");
  for (const r of rows) {
    doc.text(r.name, cols[0]!, y, { width: 245 }).text(r.pack, cols[1]!, y, { width: 95 }).text(r.ptr, cols[2]!, y).text(r.mrp, cols[3]!, y);
    y += 18;
    if (y > 760) {
      doc.addPage();
      y = 60;
    }
  }
  doc.end();
  return done;
}

export async function removeDemoData(prisma: PrismaClient) {
  await prisma.tenant.deleteMany({ where: { isDemo: true } });
  await prisma.user.deleteMany({ where: { isDemo: true } });
}

export async function seedDemo(prisma: PrismaClient, opts: { reset?: boolean; now?: Date } = {}) {
  const now = opts.now ?? new Date();
  await seedBase(prisma);
  await removeDemoData(prisma);

  const roles = {
    OWNER: await prisma.role.findUniqueOrThrow({ where: { key: "OWNER" } }),
    STAFF: await prisma.role.findUniqueOrThrow({ where: { key: "STAFF" } }),
  };
  const users: Record<keyof typeof DEMO_ACCOUNTS, { id: string; name: string }> = {} as never;
  for (const [k, a] of Object.entries(DEMO_ACCOUNTS) as [keyof typeof DEMO_ACCOUNTS, (typeof DEMO_ACCOUNTS)[keyof typeof DEMO_ACCOUNTS]][]) {
    users[k] = await prisma.user.create({
      data: { email: a.email, name: a.name, passwordHash: await hashPassword(a.password), isDemo: true, isPlatformAdmin: k === "admin" },
      select: { id: true, name: true },
    });
  }

  const summary: Record<string, number> = {};
  for (const spec of demoSpecs()) {
    const r = rng(spec.seed);
    const firstPubAt = new Date(now.getTime() - spec.publicationsDaysAgo[0]! * DAY - 3 * 3600_000);
    const lastPubAt = new Date(now.getTime() - spec.publicationsDaysAgo[spec.publicationsDaysAgo.length - 1]! * DAY - 8 * 3600_000);
    const createdAt = new Date(firstPubAt.getTime() - 7 * DAY);

    const tenant = await prisma.tenant.create({
      data: { slug: spec.slug, name: spec.name, type: spec.type, status: "ACTIVE", isDemo: true, onboardingCompletedAt: createdAt, createdAt },
    });
    const tenantId = tenant.id;

    // Assets
    const base = `public/demo/${spec.slug}`;
    await storage.put(`${base}/logo.svg`, Buffer.from(spec.hospital ? logoSvg(spec.initials, spec.primary, spec.secondary) : aarogyaLogoSvg()), "image/svg+xml");
    await storage.put(`${base}/cover.svg`, Buffer.from(coverSvg(spec.primary, spec.secondary)), "image/svg+xml");
    await storage.put(
      `${base}/pharmacist.svg`,
      Buffer.from(spec.pharmacist.variant === "a" ? avatarSvg("#C68642", "#2b2b2b", spec.primary, spec.secondary, "a") : avatarSvg("#E0AC69", "#3b2a1a", spec.primary, spec.secondary, "b")),
      "image/svg+xml",
    );

    await prisma.pharmacyProfile.create({
      data: {
        tenantId,
        legalName: spec.name,
        licenceHolderName: "Demo Pharmacy Owner",
        addressLine1: spec.hospital ? "Block C, Demo Hospital Campus (fictional address)" : "Shop 12, Demo Ghat Road (fictional address)",
        addressLine2: spec.hospital ? "Sample Nagar" : "Sample Mohalla",
        city: spec.city,
        district: spec.city,
        state: "Uttar Pradesh",
        pincode: spec.hospital ? "226098" : "221099",
        phone: spec.phone,
        email: spec.hospital ? "pharmacy@citycare.example" : "contact@aarogya.example",
        whatsapp: spec.phone,
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${spec.city}, Uttar Pradesh`)}`,
        about: spec.about,
        aboutHi: spec.aboutHi,
        openingHours: spec.hospital
          ? (["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const).map((day) => ({ day, open: "00:00", close: "23:59", closed: false }))
          : [
              ...(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const).map((day) => ({ day, open: "08:00", close: "22:00", closed: false })),
              { day: "Sun", open: "09:00", close: "14:00", closed: false },
            ],
        logoUrl: storage.publicUrl(`${base}/logo.svg`),
        createdAt,
      },
    });
    await prisma.tenantSettings.create({
      data: { tenantId, showStockQuantity: spec.showStockQuantity, hospitalDisclosureEnabled: spec.hospital, showSellingPrice: true, qrGeneratedAt: spec.hospital ? new Date(createdAt.getTime() + DAY) : null },
    });
    await prisma.websiteSettings.create({
      data: {
        tenantId,
        primaryColor: spec.primary,
        secondaryColor: spec.secondary,
        heroHeading: spec.heroHeading,
        heroHeadingHi: spec.heroHeadingHi,
        heroDescription: spec.heroDescription,
        heroDescriptionHi: spec.heroDescriptionHi,
        coverImageUrl: spec.coverPhoto,
        theme: spec.theme,
        tagline: spec.tagline,
        taglineHi: spec.taglineHi,
        gallery: spec.gallery.map((g, i) => ({ id: `demo-${i + 1}`, url: `/images/pharmasetu/${g.file}`, caption: `${g.caption} (illustrative photo)`, captionHi: `${g.captionHi} (उदाहरण फ़ोटो)` })),
        seoTitle: `${spec.name} — Licence, Pharmacist & Medicine Stock (Demo)`,
        seoDescription: `Fictional demo pharmacy in ${spec.city} showing licence details, registered pharmacist and weekly medicine stock on PharmaSetu.`,
        isPublished: true,
        allowIndexing: false,
        publishedAt: createdAt,
      },
    });
    for (const l of spec.licences) {
      await prisma.pharmacyLicence.create({
        data: {
          tenantId,
          licenceType: l.licenceType,
          licenceNumber: l.licenceNumber,
          holderName: "Demo Pharmacy Owner",
          issuingAuthority: "Licensing Authority (fictional demo entry)",
          issueDate: new Date("2024-04-01"),
          validUntil: new Date("2029-03-31"),
          premisesAddress: `${spec.hospital ? "Block C, Demo Hospital Campus, Sample Nagar" : "Shop 12, Demo Ghat Road, Sample Mohalla"}, ${spec.city}, Uttar Pradesh (fictional address)`,
          isPublic: true,
        },
      });
    }
    await prisma.pharmacist.create({
      data: {
        tenantId,
        fullName: spec.pharmacist.fullName,
        registrationNumber: spec.pharmacist.registrationNumber,
        stateCouncil: "State Pharmacy Council (fictional demo registration)",
        qualification: spec.pharmacist.qualification,
        photoUrl: storage.publicUrl(`${base}/pharmacist.svg`),
        isAppointed: true,
        isPublic: true,
        photoConsentAt: createdAt,
        photoConsentNote: "Illustrated demo avatar — no real person depicted.",
        photoConsentRecordedBy: "Seed script",
      },
    });

    // Memberships
    await prisma.tenantMembership.create({ data: { tenantId, userId: users[spec.ownerKey].id, roleId: roles.OWNER.id, createdAt } });
    if (spec.ownerKey === "owner") {
      await prisma.tenantMembership.create({ data: { tenantId, userId: users.staff.id, roleId: roles.STAFF.id, createdAt } });
    }

    // Subscription
    const plan = await prisma.subscriptionPlan.findUniqueOrThrow({ where: { key: spec.planKey } });
    await prisma.subscription.create({
      data: { tenantId, planId: plan.id, status: "ACTIVE", startsAt: createdAt, endsAt: new Date(createdAt.getTime() + 365 * DAY), graceEndsAt: new Date(createdAt.getTime() + 380 * DAY), notes: "Demo subscription (manual activation)", createdAt },
    });

    // Categories
    const catNames = [...new Set(spec.items.map((i) => i.category))];
    const cats = new Map<string, string>();
    for (const [i, name] of catNames.entries()) {
      const c = await prisma.medicineCategory.create({ data: { tenantId, name, slug: slugify(name, 60), sortOrder: i } });
      cats.set(name, c.id);
    }

    // Medicines (+ batches + initial transactions)
    const prefix = spec.hospital ? "CCH" : "AMS";
    const medData: Prisma.MedicineCreateManyInput[] = spec.items.map((it, idx) => {
      const threshold = it.kind === "DEVICE" ? 3 : 10;
      let stock: number;
      if (it.stock !== undefined && !spec.hospital) stock = it.stock;
      else {
        const roll = r();
        stock = roll < 0.1 ? 0 : roll < 0.24 ? 1 + Math.floor(r() * threshold) : threshold + 5 + Math.floor(r() * (it.kind === "DEVICE" ? 25 : 180));
      }
      const maker = it.kind === "DEVICE" ? DEVICE_MAKERS[idx % DEVICE_MAKERS.length]! : MANUFACTURERS[idx % MANUFACTURERS.length]!;
      const sku = `${prefix}-${it.code}`;
      return {
        tenantId,
        sku,
        slug: slugify(`${it.name} ${sku}`, 90),
        brandName: it.name,
        genericName: it.generic,
        manufacturer: maker,
        categoryId: cats.get(it.category)!,
        kind: it.kind,
        strength: it.strength,
        dosageForm: it.form,
        packSize: it.pack,
        prescriptionRequired: it.rx,
        mrp: it.mrp.toFixed(2),
        sellingPrice: pct(it.mrp, spec.hospital ? 0.92 : r() < 0.5 ? 1 : 0.95),
        purchasePrice: pct(it.mrp, 0.62 + r() * 0.1),
        ptr: spec.hospital ? pct(it.mrp, 0.72) : null,
        ptc: spec.hospital ? pct(it.mrp, 0.9) : null,
        stockQuantity: stock,
        lowStockThreshold: threshold,
        availability: computeAvailability(stock, threshold),
        isPublic: true,
        createdAt,
        updatedAt: new Date(lastPubAt.getTime() - 3600_000),
      };
    });
    const meds = await prisma.medicine.createManyAndReturn({ data: medData, include: { category: true } });
    summary[spec.slug] = meds.length;

    await prisma.inventoryBatch.createMany({
      data: meds.map((m, i) => {
        const roll = r();
        const days = roll < 0.04 ? -10 - Math.floor(r() * 40) : roll < 0.12 ? 15 + Math.floor(r() * 45) : roll < 0.25 ? 70 + Math.floor(r() * 110) : 365 + Math.floor(r() * 700);
        return {
          tenantId,
          medicineId: m.id,
          batchNumber: `${prefix}B${String(24000 + i * 7).padStart(5, "0")}`,
          expiryDate: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) + days * DAY),
          quantity: m.stockQuantity,
          purchasePrice: m.purchasePrice,
          supplierName: "Sample Distributors (fictional)",
          receivedAt: createdAt,
        };
      }),
    });
    await prisma.inventoryTransaction.createMany({
      data: meds.map((m) => ({ tenantId, medicineId: m.id, type: "INITIAL" as const, quantityBefore: 0, quantityAfter: m.stockQuantity, note: "Demo opening stock", userId: users[spec.ownerKey].id, createdAt })),
    });

    // Prisma sets @updatedAt itself on insert; backdate so only real later edits count as unpublished drafts.
    await prisma.$executeRaw`UPDATE "Medicine" SET "updatedAt" = ${new Date(lastPubAt.getTime() - 3600_000)} WHERE "tenantId" = ${tenantId}`;

    // Historical immutable publications (older ones with slightly different availability)
    const flags = { hospitalDisclosure: spec.hospital, showStockQuantity: spec.showStockQuantity, showSellingPrice: true };
    for (const [pi, daysAgo] of spec.publicationsDaysAgo.entries()) {
      const isLast = pi === spec.publicationsDaysAgo.length - 1;
      const publishedAt = new Date(now.getTime() - daysAgo * DAY - (2 + pi) * 3600_000);
      const items = meds.map((m) => {
        if (isLast) return toSnapshotItem(m, flags);
        const qty = Math.max(0, m.stockQuantity + Math.floor((r() - 0.4) * 40));
        const mm = { ...m, stockQuantity: qty, availability: computeAvailability(qty, m.lowStockThreshold) };
        return toSnapshotItem(mm, flags);
      });
      const c = {
        itemCount: items.length,
        inStockCount: items.filter((i) => i.availability === "IN_STOCK").length,
        lowStockCount: items.filter((i) => i.availability === "LOW_STOCK").length,
        outOfStockCount: items.filter((i) => i.availability === "OUT_OF_STOCK").length,
      };
      const pub = await prisma.stockPublication.create({
        data: { tenantId, publishedAt, publishedById: users[spec.ownerKey].id, publishedByName: users[spec.ownerKey].name, note: pi === 0 ? "First weekly stock publication" : "Weekly stock update", ...c, ...flags },
      });
      await prisma.stockPublicationItem.createMany({ data: items.map((i) => ({ ...i, publicationId: pub.id, tenantId })) });
      await prisma.auditLog.create({
        data: { tenantId, userId: users[spec.ownerKey].id, action: "stock.published", entityType: "StockPublication", entityId: pub.id, summary: `Published stock update with ${c.itemCount} items (${c.inStockCount} in stock, ${c.lowStockCount} low, ${c.outOfStockCount} out)`, createdAt: publishedAt },
      });
    }

    // A few unpublished draft changes since the last publication, so the workflow is visible.
    const draftTargets = meds.filter((_, i) => i % 11 === 3).slice(0, 4);
    for (const m of draftTargets) {
      const next = m.stockQuantity === 0 ? 24 : Math.max(0, m.stockQuantity - 7);
      await prisma.medicine.update({ where: { id: m.id }, data: { stockQuantity: next, availability: computeAvailability(next, m.lowStockThreshold) } });
      await prisma.inventoryTransaction.create({ data: { tenantId, medicineId: m.id, type: "ADJUSTMENT", quantityBefore: m.stockQuantity, quantityAfter: next, note: "Counter sale reconciliation (demo draft)", userId: users[spec.ownerKey === "owner" ? "staff" : "hospital"].id } });
      await prisma.medicine.update({ where: { id: m.id }, data: { batches: { updateMany: { where: {}, data: { quantity: next } } } } });
    }
    await prisma.auditLog.create({
      data: { tenantId, userId: users[spec.ownerKey === "owner" ? "staff" : "hospital"].id, action: "medicine.bulk_stock", entityType: "Medicine", summary: `Stock adjusted for ${draftTargets.length} medicines (not yet published)`, createdAt: new Date(now.getTime() - 3600_000) },
    });
    await prisma.auditLog.create({
      data: { tenantId, userId: users[spec.ownerKey].id, action: "profile.updated", entityType: "PharmacyProfile", summary: "Pharmacy profile completed (demo onboarding)", createdAt: new Date(createdAt.getTime() + 3600_000) },
    });

    // Manufacturer price list (fictional PDF)
    const plRows = meds.slice(0, 18).map((m) => ({ name: m.brandName, pack: m.packSize ?? "", mrp: m.mrp.toFixed(2), ptr: (m.ptr ?? m.purchasePrice)?.toFixed(2) ?? "-" }));
    const pdf = await samplePriceListPdf(`Demo Manufacturer Price List — ${MANUFACTURERS[0]}`, MANUFACTURERS[0]!, plRows);
    const plKey = `${base}/price-list-demolabs.pdf`;
    await storage.put(plKey, pdf, "application/pdf");
    await prisma.priceListDocument.create({
      data: { tenantId, title: `Price list — ${MANUFACTURERS[0]}`, manufacturer: MANUFACTURERS[0], effectiveDate: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)), fileKey: plKey, fileName: "demo-price-list-demolabs.pdf", mimeType: "application/pdf", sizeBytes: pdf.length, isPublic: true, uploadedById: users[spec.ownerKey].id, createdAt },
    });
  }

  await prisma.auditLog.create({ data: { userId: users.admin.id, action: "admin.demo_seeded", summary: `Demo tenants seeded (${Object.values(summary).reduce((a, b) => a + b, 0)} inventory records)` } });
  return summary;
}
