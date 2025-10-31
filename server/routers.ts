import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";

// Admin-only procedure wrapper
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Department management
  departments: router({
    list: protectedProcedure.query(async () => {
      return db.getDepartments();
    }),

    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return db.getDepartmentById(input.id);
    }),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createDepartment(input.name, input.description);
      }),
  }),

  // SOP management
  sops: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role === 'admin') {
        // Admins see all SOPs
        return db.getDepartments().then(async (depts) => {
          const allSOPs = [];
          for (const dept of depts) {
            const sopsList = await db.getSOPsByDepartment(dept.id);
            allSOPs.push(...sopsList);
          }
          return allSOPs;
        });
      } else {
        // Users see SOPs for their departments
        return db.getUnacknowledgedSOPsForUser(ctx.user.id);
      }
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getSOPById(input.id);
      }),

    getByDepartment: protectedProcedure
      .input(z.object({ departmentId: z.number() }))
      .query(async ({ input }) => {
        return db.getSOPsByDepartment(input.departmentId);
      }),

    create: adminProcedure
      .input(z.object({
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        content: z.string().min(1),
        departmentId: z.number(),
        fileUrl: z.string().optional(),
        fileKey: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createSOP({
          title: input.title,
          description: input.description,
          content: input.content,
          departmentId: input.departmentId,
          uploadedBy: ctx.user.id,
          fileUrl: input.fileUrl,
          fileKey: input.fileKey,
        });
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        content: z.string().optional(),
        departmentId: z.number().optional(),
        fileUrl: z.string().optional(),
        fileKey: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateSOP(id, data);
      }),

    deactivate: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deactivateSOP(input.id);
      }),
  }),

  // Acknowledgment management
  acknowledgments: router({
    submit: protectedProcedure
      .input(z.object({
        sopId: z.number(),
        deviceUUID: z.string().optional(),
        deviceMAC: z.string().optional(),
        deviceName: z.string().optional(),
        ipAddress: z.string().optional(),
        userAgent: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Check if already acknowledged
        const existing = await db.getUserAcknowledgmentForSOP(ctx.user.id, input.sopId);
        if (existing) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'SOP already acknowledged',
          });
        }

        return db.createAcknowledgment({
          userId: ctx.user.id,
          sopId: input.sopId,
          deviceUUID: input.deviceUUID,
          deviceMAC: input.deviceMAC,
          deviceName: input.deviceName,
          ipAddress: input.ipAddress,
          userAgent: input.userAgent,
          acknowledgedAt: new Date(),
        });
      }),

    getByUser: protectedProcedure.query(async ({ ctx }) => {
      return db.getAcknowledgmentsByUser(ctx.user.id);
    }),

    getBySOPId: adminProcedure
      .input(z.object({ sopId: z.number() }))
      .query(async ({ input }) => {
        return db.getAcknowledgmentsBySOPId(input.sopId);
      }),

    getStatus: protectedProcedure
      .input(z.object({ sopId: z.number() }))
      .query(async ({ input, ctx }) => {
        return db.getUserAcknowledgmentForSOP(ctx.user.id, input.sopId);
      }),
  }),

  // Notification management
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getNotificationsByUser(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.markNotificationAsRead(input.id);
      }),

    send: adminProcedure
      .input(z.object({
        userId: z.number(),
        sopId: z.number(),
        title: z.string(),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createNotification({
          userId: input.userId,
          sopId: input.sopId,
          title: input.title,
          message: input.message,
          sentAt: new Date(),
        });
      }),
  }),

  // User management
  users: router({
    list: adminProcedure.query(async () => {
      return db.getAllUsers();
    }),

    updateDepartment: adminProcedure
      .input(z.object({
        userId: z.number(),
        departmentId: z.number(),
      }))
      .mutation(async ({ input }) => {
        return db.updateUserDepartment(input.userId, input.departmentId);
      }),

    assignToDepartment: adminProcedure
      .input(z.object({
        userId: z.number(),
        departmentId: z.number(),
      }))
      .mutation(async ({ input }) => {
        return db.assignUserToDepartment(input.userId, input.departmentId);
      }),

    removeFromDepartment: adminProcedure
      .input(z.object({
        userId: z.number(),
        departmentId: z.number(),
      }))
      .mutation(async ({ input }) => {
        return db.removeUserFromDepartment(input.userId, input.departmentId);
      }),

    getDepartments: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserDepartments(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
