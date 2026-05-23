import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  addGalleryImage,
  createEmailTemplate,
  createPartnership,
  createPayment,
  createRegistration,
  createTicketPackage,
  deleteEmailTemplate,
  deleteGalleryImage,
  deleteTicketPackage,
  getDashboardStats,
  getEmailTemplateById,
  getEmailTemplates,
  getEventContent,
  getGalleryImages,
  getPartnerships,
  getPaymentById,
  getPayments,
  getRegistrationByBookingCode,
  getRegistrationByEmail,
  getRegistrations,
  getSponsorships,
  getTicketPackageById,
  getTicketPackages,
  markPaymentEmailSent,
  rejectPayment,
  updateEmailTemplate,
  updatePartnershipStatus,
  updateSponsorshipStatus,
  updateTicketPackage,
  upsertEventContent,
  verifyPayment,
  createSponsorship,
} from "./db";
import { interpolateTemplate, sendEmail } from "./email";
import { storagePut } from "./storage";

// Admin guard middleware
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Public: Event Content ─────────────────────────────────────────────────
  event: router({
    getContent: publicProcedure.query(async () => {
      return await getEventContent();
    }),
  }),

  // ─── Public: Ticket Packages ───────────────────────────────────────────────
  packages: router({
    list: publicProcedure.query(async () => {
      return await getTicketPackages(true);
    }),
    listAll: adminProcedure.query(async () => {
      return await getTicketPackages(false);
    }),
    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          price: z.number().positive(),
          seats: z.number().int().positive(),
          features: z.array(z.string()),
          allowInstallments: z.boolean().default(true),
          isActive: z.boolean().default(true),
          sortOrder: z.number().int().default(0),
        })
      )
      .mutation(async ({ input }) => {
        await createTicketPackage({
          name: input.name,
          price: String(input.price),
          seats: input.seats,
          features: input.features,
          allowInstallments: input.allowInstallments,
          isActive: input.isActive,
          sortOrder: input.sortOrder,
        });
        return { success: true };
      }),
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).optional(),
          price: z.number().positive().optional(),
          seats: z.number().int().positive().optional(),
          features: z.array(z.string()).optional(),
          allowInstallments: z.boolean().optional(),
          isActive: z.boolean().optional(),
          sortOrder: z.number().int().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, price, ...rest } = input;
        await updateTicketPackage(id, {
          ...rest,
          ...(price !== undefined ? { price: String(price) } : {}),
        });
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteTicketPackage(input.id);
        return { success: true };
      }),
  }),

  // ─── Public: Registrations ─────────────────────────────────────────────────
  registrations: router({
    create: publicProcedure
      .input(
        z.object({
          fullName: z.string().min(2),
          email: z.string().email(),
          phone: z.string().min(7),
          packageId: z.number().int(),
          installmentPercent: z.union([z.literal(50), z.literal(75), z.literal(100)]),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const pkg = await getTicketPackageById(input.packageId);
        if (!pkg) throw new TRPCError({ code: "NOT_FOUND", message: "Package not found" });

        const bookingCode = `GD${nanoid(8).toUpperCase()}`;
        const packagePrice = parseFloat(String(pkg.price));
        const amountDue = Math.round((packagePrice * input.installmentPercent) / 100 * 100) / 100;

        await createRegistration({
          bookingCode,
          fullName: input.fullName,
          email: input.email,
          phone: input.phone,
          packageId: input.packageId,
          packageName: pkg.name,
          packagePrice: String(packagePrice),
          seats: pkg.seats,
          installmentPercent: input.installmentPercent,
          amountDue: String(amountDue),
          status: "pending",
          notes: input.notes ?? null,
        });

        // Auto-create a pending payment record
        await createPayment({
          registrationId: 0, // will be updated after we get the ID
          bookingCode,
          amount: String(amountDue),
          paymentMethod: "M-Pesa",
          status: "pending",
        });

        return { success: true, bookingCode, amountDue };
      }),

    lookup: publicProcedure
      .input(z.object({ query: z.string().min(1) }))
      .query(async ({ input }) => {
        const byCode = await getRegistrationByBookingCode(input.query.trim().toUpperCase());
        if (byCode) {
          const pmts = await getPayments({ search: byCode.bookingCode });
          return { registration: byCode, payments: pmts.rows };
        }
        const byEmail = await getRegistrationByEmail(input.query.trim().toLowerCase());
        if (byEmail.length > 0) {
          return { registration: byEmail[0], payments: [] };
        }
        return null;
      }),

    // Admin
    list: adminProcedure
      .input(
        z.object({
          search: z.string().optional(),
          status: z.string().optional(),
          limit: z.number().int().default(50),
          offset: z.number().int().default(0),
        })
      )
      .query(async ({ input }) => {
        return await getRegistrations(input);
      }),
  }),

  // ─── Payments ──────────────────────────────────────────────────────────────
  payments: router({
    submit: publicProcedure
      .input(
        z.object({
          bookingCode: z.string(),
          transactionRef: z.string().min(1),
          paymentMethod: z.string().default("M-Pesa"),
          amount: z.number().positive(),
        })
      )
      .mutation(async ({ input }) => {
        const reg = await getRegistrationByBookingCode(input.bookingCode.toUpperCase());
        if (!reg) throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });

        await createPayment({
          registrationId: reg.id,
          bookingCode: reg.bookingCode,
          amount: String(input.amount),
          paymentMethod: input.paymentMethod,
          transactionRef: input.transactionRef,
          status: "pending",
        });

        return { success: true };
      }),

    list: adminProcedure
      .input(
        z.object({
          status: z.string().optional(),
          search: z.string().optional(),
          limit: z.number().int().default(50),
          offset: z.number().int().default(0),
        })
      )
      .query(async ({ input }) => {
        return await getPayments(input);
      }),

    verify: adminProcedure
      .input(
        z.object({
          paymentId: z.number(),
          sendEmail: z.boolean().default(true),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const payment = await getPaymentById(input.paymentId);
        if (!payment) throw new TRPCError({ code: "NOT_FOUND", message: "Payment not found" });

        await verifyPayment(input.paymentId, ctx.user.id);

        // Update registration status to confirmed
        const reg = await getRegistrationByBookingCode(payment.bookingCode);
        if (reg) {
          const { updateRegistrationStatus } = await import("./db");
          await updateRegistrationStatus(reg.id, "confirmed");
        }

        // Send confirmation email
        if (input.sendEmail && reg) {
          const eventData = await getEventContent();
          const templates = await getEmailTemplates();
          const defaultTemplate = templates.find((t) => t.isDefault);

          if (defaultTemplate) {
            const body = interpolateTemplate(defaultTemplate.body, {
              name: reg.fullName,
              bookingCode: reg.bookingCode,
              packageName: reg.packageName,
              amount: parseFloat(String(payment.amount)).toLocaleString(),
              eventDate: eventData?.eventDate ?? "",
              venue: eventData?.venue ?? "",
            });

            const sent = await sendEmail({
              to: reg.email,
              subject: interpolateTemplate(defaultTemplate.subject, { name: reg.fullName }),
              body,
            });

            if (sent) {
              await markPaymentEmailSent(input.paymentId);
            }
          }
        }

        return { success: true };
      }),

    reject: adminProcedure
      .input(z.object({ paymentId: z.number() }))
      .mutation(async ({ input }) => {
        await rejectPayment(input.paymentId);
        return { success: true };
      }),
  }),

  // ─── Sponsorships ──────────────────────────────────────────────────────────
  sponsorships: router({
    submit: publicProcedure
      .input(
        z.object({
          sponsorName: z.string().min(2),
          sponsorEmail: z.string().email().optional(),
          sponsorPhone: z.string().min(7),
          numberOfStudents: z.number().int().positive(),
          sponsorshipLevel: z.union([z.literal(50), z.literal(75), z.literal(100)]),
          totalAmount: z.number().positive(),
        })
      )
      .mutation(async ({ input }) => {
        await createSponsorship({
          sponsorName: input.sponsorName,
          sponsorEmail: input.sponsorEmail ?? null,
          sponsorPhone: input.sponsorPhone,
          numberOfStudents: input.numberOfStudents,
          sponsorshipLevel: input.sponsorshipLevel,
          totalAmount: String(input.totalAmount),
          status: "pending",
        });
        return { success: true };
      }),

    list: adminProcedure
      .input(
        z.object({
          status: z.string().optional(),
          limit: z.number().int().default(50),
          offset: z.number().int().default(0),
        })
      )
      .query(async ({ input }) => {
        return await getSponsorships(input);
      }),

    updateStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "confirmed", "rejected"]),
          adminNotes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await updateSponsorshipStatus(input.id, input.status, input.adminNotes);
        return { success: true };
      }),
  }),

  // ─── Partnerships ──────────────────────────────────────────────────────────
  partnerships: router({
    submit: publicProcedure
      .input(
        z.object({
          fullName: z.string().min(2),
          email: z.string().email(),
          phone: z.string().min(7),
          organization: z.string().min(2),
          proposal: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createPartnership({
          fullName: input.fullName,
          email: input.email,
          phone: input.phone,
          organization: input.organization,
          proposal: input.proposal ?? null,
          status: "pending",
        });
        return { success: true };
      }),

    list: adminProcedure
      .input(
        z.object({
          status: z.string().optional(),
          limit: z.number().int().default(50),
          offset: z.number().int().default(0),
        })
      )
      .query(async ({ input }) => {
        return await getPartnerships(input);
      }),

    updateStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "approved", "rejected"]),
          adminNotes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await updatePartnershipStatus(input.id, input.status, input.adminNotes);
        return { success: true };
      }),
  }),

  // ─── Gallery ───────────────────────────────────────────────────────────────
  gallery: router({
    list: publicProcedure.query(async () => {
      return await getGalleryImages(true);
    }),
    listAll: adminProcedure.query(async () => {
      return await getGalleryImages(false);
    }),
    upload: adminProcedure
      .input(
        z.object({
          base64: z.string(),
          mimeType: z.string(),
          caption: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.base64, "base64");
        const ext = input.mimeType.split("/")[1] ?? "jpg";
        const key = `gallery/${nanoid()}.${ext}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        await addGalleryImage({ url, fileKey: key, caption: input.caption ?? null, sortOrder: 0, isActive: true });
        return { success: true, url };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteGalleryImage(input.id);
        return { success: true };
      }),
  }),

  // ─── Admin: Content Editor ─────────────────────────────────────────────────
  admin: router({
    getStats: adminProcedure.query(async () => {
      return await getDashboardStats();
    }),

    updateContent: adminProcedure
      .input(
        z.object({
          eventTitle: z.string().optional(),
          tagline: z.string().optional(),
          eventDate: z.string().optional(),
          eventTime: z.string().optional(),
          venue: z.string().optional(),
          heroImageUrl: z.string().optional(),
          logoUrl: z.string().optional(),
          organizationName: z.string().optional(),
          aboutText: z.string().optional(),
          contactEmail: z.string().optional(),
          contactPhone: z.string().optional(),
          twitterUrl: z.string().optional(),
          linkedinUrl: z.string().optional(),
          instagramUrl: z.string().optional(),
          tiktokUrl: z.string().optional(),
          awardsNominationUrl: z.string().optional(),
          popupEnabled: z.boolean().optional(),
          popupMessage: z.string().optional(),
          popupImageUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await upsertEventContent(input);
        return { success: true };
      }),

    uploadImage: adminProcedure
      .input(z.object({ base64: z.string(), mimeType: z.string(), filename: z.string() }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.base64, "base64");
        const key = `content/${nanoid()}-${input.filename}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        return { url };
      }),

    // Email Templates
    getEmailTemplates: adminProcedure.query(async () => {
      return await getEmailTemplates();
    }),

    createEmailTemplate: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          subject: z.string().min(1),
          body: z.string().min(1),
          isDefault: z.boolean().default(false),
        })
      )
      .mutation(async ({ input }) => {
        await createEmailTemplate(input);
        return { success: true };
      }),

    updateEmailTemplate: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          subject: z.string().optional(),
          body: z.string().optional(),
          isDefault: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateEmailTemplate(id, data);
        return { success: true };
      }),

    deleteEmailTemplate: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteEmailTemplate(input.id);
        return { success: true };
      }),

    // Email Composer
    sendBulkEmail: adminProcedure
      .input(
        z.object({
          templateId: z.number().optional(),
          subject: z.string().min(1),
          body: z.string().min(1),
          recipientType: z.enum(["all", "confirmed", "pending"]),
        })
      )
      .mutation(async ({ input }) => {
        const { rows } = await getRegistrations({
          status: input.recipientType === "all" ? undefined : input.recipientType,
          limit: 1000,
        });

        let sent = 0;
        for (const reg of rows) {
          const body = interpolateTemplate(input.body, {
            name: reg.fullName,
            bookingCode: reg.bookingCode,
            packageName: reg.packageName,
            amount: parseFloat(String(reg.amountDue)).toLocaleString(),
          });
          const ok = await sendEmail({ to: reg.email, subject: input.subject, body });
          if (ok) sent++;
        }

        return { success: true, sent, total: rows.length };
      }),

    sendIndividualEmail: adminProcedure
      .input(
        z.object({
          to: z.string().email(),
          subject: z.string().min(1),
          body: z.string().min(1),
        })
      )
      .mutation(async ({ input }) => {
        const ok = await sendEmail({ to: input.to, subject: input.subject, body: input.body });
        return { success: ok };
      }),
  }),
});

export type AppRouter = typeof appRouter;
