/**
 * Non-destructive V3 upgrade for an EXISTING demo database (`npm run demo:upgrade-v3 -w @pharmasetu/api`).
 * Touches only the two fictional demo tenants (isDemo = true). Deletes nothing:
 *  - updates their address/branding/theme/photos to the V3 demo spec,
 *  - adds catalogue items that are missing (by SKU) with an opening batch and transaction,
 *  - if items were added, publishes one new stock snapshot through the same allowlist as the app.
 * Fresh installs get the same result from the normal seed.
 */
import { computeAvailability, slugify } from "@pharmasetu/shared";
import { env, isProd } from "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";
import { storage } from "../src/lib/storage.js";
import { aarogyaLogoSvg } from "../src/seed/assets.js";
import { DEVICE_MAKERS, MANUFACTURERS, pct, rng } from "../src/seed/catalog.js";
import { demoSpecs } from "../src/seed/demo.js";
import { counts, loadDraft } from "../src/services/publication.service.js";

async function main() {
  if (isProd && !env.ALLOW_DEMO_SEED_IN_PRODUCTION) {
    console.log("NODE_ENV=production: demo upgrade disabled.");
    return;
  }
  for (const spec of demoSpecs()) {
    const t = await prisma.tenant.findFirst({ where: { slug: spec.slug, isDemo: true }, include: { memberships: { include: { user: true, role: true } } } });
    if (!t) {
      console.log(`- ${spec.slug}: not found (run the normal seed instead)`);
      continue;
    }
    const base = `public/demo/${spec.slug}`;
    if (!spec.hospital) await storage.put(`${base}/logo.svg`, Buffer.from(aarogyaLogoSvg()), "image/svg+xml");
    await prisma.pharmacyProfile.update({
      where: { tenantId: t.id },
      data: {
        city: spec.city,
        district: spec.city,
        addressLine1: spec.hospital ? "Block C, Demo Hospital Campus (fictional address)" : "Shop 12, Demo Ghat Road (fictional address)",
        addressLine2: spec.hospital ? "Sample Nagar" : "Sample Mohalla",
        pincode: spec.hospital ? "226098" : "221099",
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${spec.city}, Uttar Pradesh`)}`,
      },
    });
    await prisma.websiteSettings.update({
      where: { tenantId: t.id },
      data: {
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
        seoDescription: `Fictional demo pharmacy in ${spec.city} showing licence details, registered pharmacist and weekly medicine stock on PharmaSetu.`,
      },
    });
    await prisma.pharmacyLicence.updateMany({
      where: { tenantId: t.id },
      data: { premisesAddress: `${spec.hospital ? "Block C, Demo Hospital Campus, Sample Nagar" : "Shop 12, Demo Ghat Road, Sample Mohalla"}, ${spec.city}, Uttar Pradesh (fictional address)` },
    });

    // Missing catalogue items
    const prefix = spec.hospital ? "CCH" : "AMS";
    const existing = new Set((await prisma.medicine.findMany({ where: { tenantId: t.id }, select: { sku: true } })).map((m) => m.sku));
    const missing = spec.items.filter((it) => !existing.has(`${prefix}-${it.code}`));
    const owner = t.memberships.find((m) => m.role.key === "OWNER")?.user;
    const r = rng(spec.seed + 3);
    let added = 0;
    for (const [idx, it] of missing.entries()) {
      const cat =
        (await prisma.medicineCategory.findFirst({ where: { tenantId: t.id, name: it.category } })) ??
        (await prisma.medicineCategory.create({ data: { tenantId: t.id, name: it.category, slug: slugify(it.category, 60), sortOrder: 50 + idx } }));
      const threshold = it.kind === "DEVICE" ? 3 : 10;
      const roll = r();
      const stock = roll < 0.08 ? 0 : roll < 0.2 ? 1 + Math.floor(r() * threshold) : threshold + 5 + Math.floor(r() * (it.kind === "DEVICE" ? 25 : 120));
      const sku = `${prefix}-${it.code}`;
      const m = await prisma.medicine.create({
        data: {
          tenantId: t.id,
          sku,
          slug: slugify(`${it.name} ${sku}`, 90),
          brandName: it.name,
          genericName: it.generic,
          manufacturer: it.kind === "DEVICE" ? DEVICE_MAKERS[idx % DEVICE_MAKERS.length]! : MANUFACTURERS[idx % MANUFACTURERS.length]!,
          categoryId: cat.id,
          kind: it.kind,
          strength: it.strength,
          dosageForm: it.form,
          packSize: it.pack,
          prescriptionRequired: it.rx,
          mrp: it.mrp.toFixed(2),
          sellingPrice: pct(it.mrp, r() < 0.5 ? 1 : 0.95),
          purchasePrice: pct(it.mrp, 0.62 + r() * 0.1),
          ptr: spec.hospital ? pct(it.mrp, 0.72) : null,
          ptc: spec.hospital ? pct(it.mrp, 0.9) : null,
          stockQuantity: stock,
          lowStockThreshold: threshold,
          availability: computeAvailability(stock, threshold),
          isPublic: true,
        },
      });
      await prisma.inventoryBatch.create({
        data: { tenantId: t.id, medicineId: m.id, batchNumber: `${prefix}V3${String(100 + idx).padStart(4, "0")}`, expiryDate: new Date(Date.now() + (400 + Math.floor(r() * 500)) * 86_400_000), quantity: stock, purchasePrice: m.purchasePrice, supplierName: "Sample Distributors (fictional)" },
      });
      await prisma.inventoryTransaction.create({ data: { tenantId: t.id, medicineId: m.id, type: "INITIAL", quantityBefore: 0, quantityAfter: stock, note: "Demo opening stock (V3 range)", userId: owner?.id ?? null } });
      added++;
    }

    if (added > 0) {
      await prisma.$transaction(async (tx) => {
        const { flags, items } = await loadDraft(tx, t.id);
        const c = counts(items);
        const pub = await tx.stockPublication.create({
          data: { tenantId: t.id, publishedById: owner?.id ?? null, publishedByName: owner?.name ?? "Demo owner", note: "Weekly stock update (new everyday healthcare range)", ...c, ...flags },
        });
        await tx.stockPublicationItem.createMany({ data: items.map((i) => ({ ...i, publicationId: pub.id, tenantId: t.id })) });
        await tx.auditLog.create({
          data: { tenantId: t.id, userId: owner?.id ?? null, action: "stock.published", entityType: "StockPublication", entityId: pub.id, summary: `Published stock update with ${c.itemCount} items (${c.inStockCount} in stock, ${c.lowStockCount} low, ${c.outOfStockCount} out)` },
        });
      });
    }
    const total = await prisma.medicine.count({ where: { tenantId: t.id, archivedAt: null } });
    console.log(`✔ ${spec.slug}: profile/website updated, ${added} items added, ${total} active items`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
