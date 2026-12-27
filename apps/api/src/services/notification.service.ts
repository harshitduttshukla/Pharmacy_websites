import { formatIST } from "@pharmasetu/shared";
import { prisma } from "../lib/prisma.js";
import { tenantFreshness } from "./tenant-context.js";

const DAY = 86_400_000;

async function notify(tenantId: string, dedupeKey: string, type: string, title: string, body: string, href?: string) {
  await prisma.notification.upsert({
    where: { tenantId_dedupeKey: { tenantId, dedupeKey } },
    create: { tenantId, dedupeKey, type, title, body, href },
    update: {},
  });
}

/** Generates in-app reminders for one tenant. Idempotent thanks to dedupe keys. */
export async function runRemindersForTenant(tenantId: string, now = new Date()) {
  const { settings, freshness } = await tenantFreshness(tenantId, now);
  if (!settings.remindersEnabled) return;

  if (freshness.state === "NEVER") {
    await notify(tenantId, "stock-never", "STOCK_DUE", "Publish your first stock update", "Your public website will show medicine availability after your first confirmed stock publication.", "/dashboard/stock-publications");
  } else if (freshness.state === "DUE_SOON" && freshness.nextDueAt) {
    await notify(tenantId, `stock-due-${freshness.nextDueAt.slice(0, 10)}`, "STOCK_DUE", "Weekly stock update due soon", `Next update due by ${formatIST(freshness.nextDueAt)}.`, "/dashboard/stock-publications");
  } else if (freshness.state === "OVERDUE" && freshness.nextDueAt) {
    await notify(tenantId, `stock-overdue-${freshness.nextDueAt.slice(0, 10)}`, "STOCK_OVERDUE", "Weekly stock update overdue", `The update was due on ${formatIST(freshness.nextDueAt)}. Your public website is showing a freshness warning.`, "/dashboard/stock-publications");
  }

  const licenceHorizon = new Date(now.getTime() + settings.licenceExpiryAlertDays * DAY);
  const licences = await prisma.pharmacyLicence.findMany({ where: { tenantId, validUntil: { not: null, lte: licenceHorizon } } });
  for (const l of licences) {
    const expired = l.validUntil! < now;
    await notify(
      tenantId,
      `licence-${l.id}-${l.validUntil!.toISOString().slice(0, 10)}`,
      "LICENCE_EXPIRY",
      expired ? `Licence ${l.licenceNumber} has expired` : `Licence ${l.licenceNumber} expires soon`,
      `Validity ${expired ? "ended" : "ends"} on ${formatIST(l.validUntil, "date")}.`,
      "/dashboard/licences",
    );
  }

  const expiryHorizon = new Date(now.getTime() + settings.expiryAlertDays * DAY);
  const expiring = await prisma.inventoryBatch.count({ where: { tenantId, quantity: { gt: 0 }, expiryDate: { lte: expiryHorizon }, medicine: { archivedAt: null } } });
  if (expiring > 0) {
    const week = new Date(now.getTime() - (now.getTime() % (7 * DAY))).toISOString().slice(0, 10);
    await notify(tenantId, `expiry-${week}`, "INVENTORY_EXPIRY", `${expiring} batch(es) expiring within ${settings.expiryAlertDays} days`, "Review near-expiry stock in Inventory.", "/dashboard/inventory?expiring=true");
  }
}

export async function runAllReminders() {
  const tenants = await prisma.tenant.findMany({ where: { status: { not: "SUSPENDED" } }, select: { id: true } });
  for (const t of tenants) {
    try {
      await runRemindersForTenant(t.id);
    } catch (e) {
      console.error("[reminders] tenant", t.id, e);
    }
  }
}
