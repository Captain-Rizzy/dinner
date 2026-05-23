import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the db module so tests run without a live database
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(null),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
  getEventContent: vi.fn().mockResolvedValue({
    id: 1,
    eventTitle: "Gala Dinner 2026",
    tagline: "An evening of excellence",
    eventDate: "2026-06-12",
    eventTime: "6:30 PM – 11:00 PM",
    venue: "Kingfisher Nest Hotel",
    heroImageUrl: null,
    logoUrl: null,
    organizationName: "CSA",
    aboutText: "About the event",
    contactEmail: "info@gala.com",
    contactPhone: "+254 700 000000",
    twitterUrl: null,
    linkedinUrl: null,
    instagramUrl: null,
    tiktokUrl: null,
    awardsNominationUrl: null,
    popupEnabled: true,
    popupMessage: "Tickets on sale!",
    popupImageUrl: null,
    updatedAt: new Date(),
  }),
  upsertEventContent: vi.fn().mockResolvedValue(undefined),
  getTicketPackages: vi.fn().mockResolvedValue([
    { id: 1, name: "Individual", price: "5000.00", seats: 1, features: ["Seat", "Dinner"], allowInstallments: true, isActive: true, sortOrder: 1, createdAt: new Date(), updatedAt: new Date() },
    { id: 2, name: "Couple", price: "9000.00", seats: 2, features: ["2 Seats", "Dinner"], allowInstallments: true, isActive: true, sortOrder: 2, createdAt: new Date(), updatedAt: new Date() },
    { id: 3, name: "VIP Member", price: "15000.00", seats: 1, features: ["VIP Seat", "Dinner", "Gift"], allowInstallments: true, isActive: true, sortOrder: 5, createdAt: new Date(), updatedAt: new Date() },
  ]),
  getTicketPackageById: vi.fn().mockResolvedValue(null),
  createTicketPackage: vi.fn().mockResolvedValue({ id: 1 }),
  updateTicketPackage: vi.fn().mockResolvedValue(undefined),
  deleteTicketPackage: vi.fn().mockResolvedValue(undefined),
  getRegistrationByBookingCode: vi.fn().mockResolvedValue(null),
  getRegistrationByEmail: vi.fn().mockResolvedValue([]),
  createRegistration: vi.fn().mockResolvedValue({ id: 1, bookingCode: "GD-TEST-001" }),
  getRegistrations: vi.fn().mockResolvedValue({ rows: [], total: 0 }),
  updateRegistrationStatus: vi.fn().mockResolvedValue(undefined),
  getPayments: vi.fn().mockResolvedValue({ rows: [], total: 0 }),
  getPaymentById: vi.fn().mockResolvedValue(null),
  createPayment: vi.fn().mockResolvedValue({ id: 1 }),
  verifyPayment: vi.fn().mockResolvedValue(undefined),
  rejectPayment: vi.fn().mockResolvedValue(undefined),
  markPaymentEmailSent: vi.fn().mockResolvedValue(undefined),
  getSponsorships: vi.fn().mockResolvedValue({ rows: [], total: 0 }),
  createSponsorship: vi.fn().mockResolvedValue({ id: 1 }),
  updateSponsorshipStatus: vi.fn().mockResolvedValue(undefined),
  getPartnerships: vi.fn().mockResolvedValue({ rows: [], total: 0 }),
  createPartnership: vi.fn().mockResolvedValue({ id: 1 }),
  updatePartnershipStatus: vi.fn().mockResolvedValue(undefined),
  getGalleryImages: vi.fn().mockResolvedValue([]),
  addGalleryImage: vi.fn().mockResolvedValue({ id: 1 }),
  deleteGalleryImage: vi.fn().mockResolvedValue(undefined),
  getDashboardStats: vi.fn().mockResolvedValue({ totalRegistrations: 0, totalRevenue: "0", pendingPayments: 0, confirmedRegistrations: 0, pendingSponsorships: 0, pendingPartnerships: 0 }),
  getEmailTemplates: vi.fn().mockResolvedValue([]),
  getEmailTemplateById: vi.fn().mockResolvedValue(null),
  createEmailTemplate: vi.fn().mockResolvedValue({ id: 1 }),
  updateEmailTemplate: vi.fn().mockResolvedValue(undefined),
  deleteEmailTemplate: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./email", () => ({
  sendEmail: vi.fn().mockResolvedValue({ success: true }),
  sendPaymentConfirmationEmail: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ key: "test-key", url: "/manus-storage/test-key" }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-open-id",
      email: "admin@gala.com",
      name: "Admin User",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("event.getContent", () => {
  it("returns event content for public users", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.event.getContent();
    expect(result).toBeDefined();
    expect(result?.eventTitle).toBe("Gala Dinner 2026");
    expect(result?.eventDate).toBe("2026-06-12");
  });
});

describe("packages.list", () => {
  it("returns active packages for public users", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.packages.list();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(3);
    expect(result[0].name).toBe("Individual");
  });
});

describe("packages.listAll", () => {
  it("requires admin role", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.packages.listAll()).rejects.toThrow();
  });

  it("allows admin access", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.packages.listAll();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("registrations.lookup", () => {
  it("returns null for non-existent booking code", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.registrations.lookup({ query: "NONEXISTENT" });
    expect(result).toBeNull();
  });
});

describe("admin.getStats", () => {
  it("requires authentication", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.admin.getStats()).rejects.toThrow();
  });

  it("returns stats for admin", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.getStats();
    expect(result).toHaveProperty("totalRegistrations");
    expect(result).toHaveProperty("totalRevenue");
    expect(result).toHaveProperty("pendingPayments");
  });
});

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
  });
});

describe("sponsorships.submit", () => {
  it("submits a sponsorship request", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.sponsorships.submit({
      sponsorName: "John Doe",
      sponsorPhone: "+254700000001",
      sponsorEmail: "john@example.com",
      numberOfStudents: 2,
      sponsorshipLevel: 100,
      totalAmount: 10000,
    });
    expect(result).toEqual({ success: true });
  });
});

describe("partnerships.submit", () => {
  it("submits a partnership request", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.partnerships.submit({
      fullName: "Jane Corp",
      email: "jane@corp.com",
      phone: "+254700000002",
      organization: "Corp Ltd",
      proposal: "We want to partner",
    });
    expect(result).toEqual({ success: true });
  });
});
