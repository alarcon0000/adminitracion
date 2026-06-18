import { z } from "zod";
import { createRouter, authedQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { reservations } from "@db/schema";
import { eq, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const reservationRouter = createRouter({
  list: adminQuery.query(async () => {
    const db = getDb();
    return db.query.reservations.findMany({ with: { user: true, area: true }, orderBy: (reservations, { desc }) => [desc(reservations.createdAt)] });
  }),

  myReservations: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    return db.query.reservations.findMany({ where: eq(reservations.userId, ctx.user.id), with: { area: true }, orderBy: (reservations, { desc }) => [desc(reservations.reservationDate)] });
  }),

  getById: authedQuery.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
    const db = getDb();
    const res = await db.query.reservations.findFirst({ where: eq(reservations.id, input.id), with: { user: true, area: true } });
    if (!res) throw new TRPCError({ code: "NOT_FOUND" });
    if (ctx.user.role === "resident" && res.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
    return res;
  }),

  checkAvailability: authedQuery.input(z.object({
    areaId: z.number(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTime: z.string().regex(/^\d{2}:\d{2}$/), endTime: z.string().regex(/^\d{2}:\d{2}$/), excludeId: z.number().optional(),
  })).query(async ({ input }) => {
    const db = getDb();
    const existing = await db.query.reservations.findMany({ where: and(eq(reservations.areaId, input.areaId), eq(reservations.status, "active")) });
    const formattedStart = `${input.startTime}:00`;
    const formattedEnd = `${input.endTime}:00`;
    const hasOverlap = existing.some((r) => {
      if (input.excludeId && r.id === input.excludeId) return false;
      return formattedStart < r.endTime && formattedEnd > r.startTime;
    });
    return { available: !hasOverlap };
  }),

  create: authedQuery.input(z.object({
    areaId: z.number(), reservationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTime: z.string().regex(/^\d{2}:\d{2}$/), endTime: z.string().regex(/^\d{2}:\d{2}$/), notes: z.string().optional(),
  })).mutation(async ({ input, ctx }) => {
    const db = getDb();
    const userId = ctx.user.id;
    const formattedStart = `${input.startTime}:00`;
    const formattedEnd = `${input.endTime}:00`;
    const existing = await db.query.reservations.findMany({ where: and(eq(reservations.areaId, input.areaId), eq(reservations.status, "active")) });
    const hasOverlap = existing.some((r) => formattedStart < r.endTime && formattedEnd > r.startTime);
    if (hasOverlap) throw new TRPCError({ code: "CONFLICT", message: "El horario seleccionado ya esta reservado" });

    const [newRes] = await db.insert(reservations).values({
      userId, areaId: input.areaId, reservationDate: input.reservationDate,
      startTime: formattedStart, endTime: formattedEnd, status: "active", notes: input.notes,
    }).returning();
    return db.query.reservations.findFirst({ where: eq(reservations.id, newRes.id), with: { user: true, area: true } });
  }),

  cancel: authedQuery.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
    const db = getDb();
    const res = await db.query.reservations.findFirst({ where: eq(reservations.id, input.id) });
    if (!res) throw new TRPCError({ code: "NOT_FOUND" });
    if (ctx.user.role === "resident" && res.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
    await db.update(reservations).set({ status: "cancelled" }).where(eq(reservations.id, input.id));
    return { success: true };
  }),

  delete: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(reservations).where(eq(reservations.id, input.id));
    return { success: true };
  }),

  byAreaAndDate: authedQuery.input(z.object({ areaId: z.number(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })).query(async ({ input }) => {
    const db = getDb();
    return db.query.reservations.findMany({
      where: and(eq(reservations.areaId, input.areaId), eq(reservations.status, "active")),
      with: { user: true }, orderBy: (reservations, { asc }) => [asc(reservations.startTime)],
    });
  }),

  stats: adminQuery.query(async () => {
    const db = getDb();
    const allReservations = await db.query.reservations.findMany();
    return {
      active: allReservations.filter((r) => r.status === "active").length,
      cancelled: allReservations.filter((r) => r.status === "cancelled").length,
      completed: allReservations.filter((r) => r.status === "completed").length,
      total: allReservations.length,
    };
  }),

  myStats: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    if (ctx.user.role !== "resident") return null;
    const myReservations = await db.query.reservations.findMany({ where: eq(reservations.userId, ctx.user.id) });
    return { active: myReservations.filter((r) => r.status === "active").length, total: myReservations.length };
  }),
});
