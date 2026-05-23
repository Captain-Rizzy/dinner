import {
  boolean,
  decimal,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Event Content (single row, admin-editable) ───────────────────────────────
export const eventContent = mysqlTable("event_content", {
  id: int("id").autoincrement().primaryKey(),
  eventTitle: varchar("eventTitle", { length: 255 }).notNull().default("Gala Dinner 2026"),
  tagline: text("tagline"),
  eventDate: varchar("eventDate", { length: 64 }).notNull().default("2026-06-12"),
  eventTime: varchar("eventTime", { length: 64 }).notNull().default("6:30 PM – 11:00 PM"),
  venue: varchar("venue", { length: 255 }).notNull().default("Kingfisher Nest Hotel"),
  heroImageUrl: text("heroImageUrl"),
  logoUrl: text("logoUrl"),
  organizationName: varchar("organizationName", { length: 255 }).default("Gala Organizing Committee"),
  aboutText: text("aboutText"),
  contactEmail: varchar("contactEmail", { length: 320 }).default("info@galadinner.com"),
  contactPhone: varchar("contactPhone", { length: 64 }).default("+254 700 000000"),
  twitterUrl: varchar("twitterUrl", { length: 255 }),
  linkedinUrl: varchar("linkedinUrl", { length: 255 }),
  instagramUrl: varchar("instagramUrl", { length: 255 }),
  tiktokUrl: varchar("tiktokUrl", { length: 255 }),
  awardsNominationUrl: varchar("awardsNominationUrl", { length: 512 }),
  popupEnabled: boolean("popupEnabled").default(true),
  popupMessage: text("popupMessage"),
  popupImageUrl: text("popupImageUrl"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EventContent = typeof eventContent.$inferSelect;

// ─── Ticket Packages ──────────────────────────────────────────────────────────
export const ticketPackages = mysqlTable("ticket_packages", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 128 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  seats: int("seats").notNull().default(1),
  features: json("features").$type<string[]>().notNull(),
  allowInstallments: boolean("allowInstallments").default(true).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TicketPackage = typeof ticketPackages.$inferSelect;

// ─── Registrations ────────────────────────────────────────────────────────────
export const registrations = mysqlTable("registrations", {
  id: int("id").autoincrement().primaryKey(),
  bookingCode: varchar("bookingCode", { length: 32 }).notNull().unique(),
  fullName: varchar("fullName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  packageId: int("packageId").notNull(),
  packageName: varchar("packageName", { length: 128 }).notNull(),
  packagePrice: decimal("packagePrice", { precision: 10, scale: 2 }).notNull(),
  seats: int("seats").notNull().default(1),
  installmentPercent: int("installmentPercent").notNull().default(100), // 50, 75, or 100
  amountDue: decimal("amountDue", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled"]).default("pending").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Registration = typeof registrations.$inferSelect;

// ─── Payments ─────────────────────────────────────────────────────────────────
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  registrationId: int("registrationId").notNull(),
  bookingCode: varchar("bookingCode", { length: 32 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("paymentMethod", { length: 64 }).default("M-Pesa"),
  transactionRef: varchar("transactionRef", { length: 128 }),
  status: mysqlEnum("status", ["pending", "verified", "rejected"]).default("pending").notNull(),
  verifiedAt: timestamp("verifiedAt"),
  verifiedBy: int("verifiedBy"), // admin user id
  emailSent: boolean("emailSent").default(false).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;

// ─── Sponsorships ─────────────────────────────────────────────────────────────
export const sponsorships = mysqlTable("sponsorships", {
  id: int("id").autoincrement().primaryKey(),
  sponsorName: varchar("sponsorName", { length: 255 }).notNull(),
  sponsorEmail: varchar("sponsorEmail", { length: 320 }),
  sponsorPhone: varchar("sponsorPhone", { length: 32 }).notNull(),
  numberOfStudents: int("numberOfStudents").notNull().default(1),
  sponsorshipLevel: int("sponsorshipLevel").notNull().default(100), // 50, 75, 100 percent
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "rejected"]).default("pending").notNull(),
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Sponsorship = typeof sponsorships.$inferSelect;

// ─── Partnerships ─────────────────────────────────────────────────────────────
export const partnerships = mysqlTable("partnerships", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("fullName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  organization: varchar("organization", { length: 255 }).notNull(),
  proposal: text("proposal"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Partnership = typeof partnerships.$inferSelect;

// ─── Gallery ──────────────────────────────────────────────────────────────────
export const galleryImages = mysqlTable("gallery_images", {
  id: int("id").autoincrement().primaryKey(),
  url: text("url").notNull(),
  fileKey: varchar("fileKey", { length: 512 }),
  caption: varchar("caption", { length: 255 }),
  sortOrder: int("sortOrder").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GalleryImage = typeof galleryImages.$inferSelect;

// ─── Email Templates ──────────────────────────────────────────────────────────
export const emailTemplates = mysqlTable("email_templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 128 }).notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  body: text("body").notNull(),
  isDefault: boolean("isDefault").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailTemplate = typeof emailTemplates.$inferSelect;
