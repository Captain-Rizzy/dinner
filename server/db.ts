import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  emailTemplates,
  eventContent,
  galleryImages,
  InsertUser,
  partnerships,
  payments,
  registrations,
  sponsorships,
  ticketPackages,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod"] as const;
  type TextField = (typeof textFields)[number];
  const assignNullable = (field: TextField) => {
    const value = user[field];
    if (value === undefined) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  };
  textFields.forEach(assignNullable);

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

// ─── Event Content ────────────────────────────────────────────────────────────
export async function getEventContent() {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(eventContent).limit(1);
  return rows[0] ?? null;
}

export async function upsertEventContent(data: Partial<typeof eventContent.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  const existing = await getEventContent();
  if (existing) {
    await db.update(eventContent).set(data).where(eq(eventContent.id, existing.id));
  } else {
    await db.insert(eventContent).values(data as typeof eventContent.$inferInsert);
  }
}

// ─── Ticket Packages ──────────────────────────────────────────────────────────
export async function getTicketPackages(activeOnly = false) {
  const db = await getDb();
  if (!db) return [];
  const query = db.select().from(ticketPackages);
  if (activeOnly) {
    return await db.select().from(ticketPackages).where(eq(ticketPackages.isActive, true)).orderBy(ticketPackages.sortOrder);
  }
  return await query.orderBy(ticketPackages.sortOrder);
}

export async function getTicketPackageById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(ticketPackages).where(eq(ticketPackages.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createTicketPackage(data: typeof ticketPackages.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(ticketPackages).values(data);
}

export async function updateTicketPackage(id: number, data: Partial<typeof ticketPackages.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db.update(ticketPackages).set(data).where(eq(ticketPackages.id, id));
}

export async function deleteTicketPackage(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(ticketPackages).where(eq(ticketPackages.id, id));
}

// ─── Registrations ────────────────────────────────────────────────────────────
export async function createRegistration(data: typeof registrations.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(registrations).values(data);
}

export async function getRegistrations(opts?: { search?: string; status?: string; limit?: number; offset?: number }) {
  const db = await getDb();
  if (!db) return { rows: [], total: 0 };

  const conditions = [];
  if (opts?.status && opts.status !== "all") {
    conditions.push(eq(registrations.status, opts.status as "pending" | "confirmed" | "cancelled"));
  }
  if (opts?.search) {
    conditions.push(
      or(
        like(registrations.fullName, `%${opts.search}%`),
        like(registrations.email, `%${opts.search}%`),
        like(registrations.bookingCode, `%${opts.search}%`),
        like(registrations.phone, `%${opts.search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countResult] = await Promise.all([
    db
      .select()
      .from(registrations)
      .where(where)
      .orderBy(desc(registrations.createdAt))
      .limit(opts?.limit ?? 50)
      .offset(opts?.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(registrations).where(where),
  ]);

  return { rows, total: Number(countResult[0]?.count ?? 0) };
}

export async function getRegistrationByBookingCode(bookingCode: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(registrations).where(eq(registrations.bookingCode, bookingCode)).limit(1);
  return rows[0] ?? null;
}

export async function getRegistrationByEmail(email: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(registrations).where(eq(registrations.email, email)).orderBy(desc(registrations.createdAt));
}

export async function updateRegistrationStatus(id: number, status: "pending" | "confirmed" | "cancelled") {
  const db = await getDb();
  if (!db) return;
  await db.update(registrations).set({ status }).where(eq(registrations.id, id));
}

// ─── Payments ─────────────────────────────────────────────────────────────────
export async function createPayment(data: typeof payments.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(payments).values(data);
}

export async function getPayments(opts?: { status?: string; search?: string; limit?: number; offset?: number }) {
  const db = await getDb();
  if (!db) return { rows: [], total: 0 };

  const conditions = [];
  if (opts?.status && opts.status !== "all") {
    conditions.push(eq(payments.status, opts.status as "pending" | "verified" | "rejected"));
  }
  if (opts?.search) {
    conditions.push(
      or(
        like(payments.bookingCode, `%${opts.search}%`),
        like(payments.transactionRef, `%${opts.search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countResult] = await Promise.all([
    db.select().from(payments).where(where).orderBy(desc(payments.createdAt)).limit(opts?.limit ?? 50).offset(opts?.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(payments).where(where),
  ]);

  return { rows, total: Number(countResult[0]?.count ?? 0) };
}

export async function getPaymentById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function verifyPayment(id: number, adminId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(payments).set({ status: "verified", verifiedAt: new Date(), verifiedBy: adminId }).where(eq(payments.id, id));
}

export async function rejectPayment(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(payments).set({ status: "rejected" }).where(eq(payments.id, id));
}

export async function markPaymentEmailSent(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(payments).set({ emailSent: true }).where(eq(payments.id, id));
}

// ─── Sponsorships ─────────────────────────────────────────────────────────────
export async function createSponsorship(data: typeof sponsorships.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(sponsorships).values(data);
}

export async function getSponsorships(opts?: { status?: string; limit?: number; offset?: number }) {
  const db = await getDb();
  if (!db) return { rows: [], total: 0 };

  const conditions = [];
  if (opts?.status && opts.status !== "all") {
    conditions.push(eq(sponsorships.status, opts.status as "pending" | "confirmed" | "rejected"));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countResult] = await Promise.all([
    db.select().from(sponsorships).where(where).orderBy(desc(sponsorships.createdAt)).limit(opts?.limit ?? 50).offset(opts?.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(sponsorships).where(where),
  ]);

  return { rows, total: Number(countResult[0]?.count ?? 0) };
}

export async function updateSponsorshipStatus(id: number, status: "pending" | "confirmed" | "rejected", adminNotes?: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(sponsorships).set({ status, adminNotes: adminNotes ?? null }).where(eq(sponsorships.id, id));
}

// ─── Partnerships ─────────────────────────────────────────────────────────────
export async function createPartnership(data: typeof partnerships.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(partnerships).values(data);
}

export async function getPartnerships(opts?: { status?: string; limit?: number; offset?: number }) {
  const db = await getDb();
  if (!db) return { rows: [], total: 0 };

  const conditions = [];
  if (opts?.status && opts.status !== "all") {
    conditions.push(eq(partnerships.status, opts.status as "pending" | "approved" | "rejected"));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countResult] = await Promise.all([
    db.select().from(partnerships).where(where).orderBy(desc(partnerships.createdAt)).limit(opts?.limit ?? 50).offset(opts?.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(partnerships).where(where),
  ]);

  return { rows, total: Number(countResult[0]?.count ?? 0) };
}

export async function updatePartnershipStatus(id: number, status: "pending" | "approved" | "rejected", adminNotes?: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(partnerships).set({ status, adminNotes: adminNotes ?? null }).where(eq(partnerships.id, id));
}

// ─── Gallery ──────────────────────────────────────────────────────────────────
export async function getGalleryImages(activeOnly = true) {
  const db = await getDb();
  if (!db) return [];
  if (activeOnly) {
    return await db.select().from(galleryImages).where(eq(galleryImages.isActive, true)).orderBy(galleryImages.sortOrder);
  }
  return await db.select().from(galleryImages).orderBy(galleryImages.sortOrder);
}

export async function addGalleryImage(data: typeof galleryImages.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(galleryImages).values(data);
}

export async function deleteGalleryImage(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(galleryImages).set({ isActive: false }).where(eq(galleryImages.id, id));
}

// ─── Email Templates ──────────────────────────────────────────────────────────
export async function getEmailTemplates() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(emailTemplates).orderBy(emailTemplates.createdAt);
}

export async function getEmailTemplateById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(emailTemplates).where(eq(emailTemplates.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createEmailTemplate(data: typeof emailTemplates.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(emailTemplates).values(data);
}

export async function updateEmailTemplate(id: number, data: Partial<typeof emailTemplates.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db.update(emailTemplates).set(data).where(eq(emailTemplates.id, id));
}

export async function deleteEmailTemplate(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(emailTemplates).where(eq(emailTemplates.id, id));
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;

  const [
    totalRegistrations,
    confirmedRegistrations,
    pendingPayments,
    verifiedPayments,
    totalSponsorships,
    totalPartnerships,
    revenueResult,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(registrations),
    db.select({ count: sql<number>`count(*)` }).from(registrations).where(eq(registrations.status, "confirmed")),
    db.select({ count: sql<number>`count(*)` }).from(payments).where(eq(payments.status, "pending")),
    db.select({ count: sql<number>`count(*)` }).from(payments).where(eq(payments.status, "verified")),
    db.select({ count: sql<number>`count(*)` }).from(sponsorships).where(eq(sponsorships.status, "pending")),
    db.select({ count: sql<number>`count(*)` }).from(partnerships).where(eq(partnerships.status, "pending")),
    db.select({ total: sql<string>`COALESCE(SUM(amount), 0)` }).from(payments).where(eq(payments.status, "verified")),
  ]);

  return {
    totalRegistrations: Number(totalRegistrations[0]?.count ?? 0),
    confirmedRegistrations: Number(confirmedRegistrations[0]?.count ?? 0),
    pendingPayments: Number(pendingPayments[0]?.count ?? 0),
    verifiedPayments: Number(verifiedPayments[0]?.count ?? 0),
    pendingSponsorships: Number(totalSponsorships[0]?.count ?? 0),
    pendingPartnerships: Number(totalPartnerships[0]?.count ?? 0),
    totalRevenue: parseFloat(revenueResult[0]?.total ?? "0"),
  };
}
