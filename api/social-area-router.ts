import { z } from "zod";
import { createRouter, authedQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { socialAreas } from "@db/schema";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const socialAreaRouter = createRouter({
  list: authedQuery.query(async () => {
    const db = getDb();
    return db.query.socialAreas.findMany({ orderBy: (socialAreas, { asc }) => [asc(socialAreas.name)] });
  }),

  getById: authedQuery.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const db = getDb();
    const area = await db.query.socialAreas.findFirst({ where: eq(socialAreas.id, input.id), with: { reservations: true } });
    if (!area) throw new TRPCError({ code: "NOT_FOUND" });
    return area;
  }),

  create: adminQuery.input(z.object({
    name: z.string().min(1), description: z.string().optional(), capacity: z.number().optional(),
    status: z.enum(["active", "inactive"]).default("active"),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const [newArea] = await db.insert(socialAreas).values(input).returning();
    return db.query.socialAreas.findFirst({ where: eq(socialAreas.id, newArea.id) });
  }),

  update: adminQuery.input(z.object({
    id: z.number(), name: z.string().min(1).optional(), description: z.string().optional(),
    capacity: z.number().optional(), status: z.enum(["active", "inactive"]).optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, ...data } = input;
    await db.update(socialAreas).set(data).where(eq(socialAreas.id, id));
    return db.query.socialAreas.findFirst({ where: eq(socialAreas.id, id) });
  }),

  delete: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(socialAreas).where(eq(socialAreas.id, input.id));
    return { success: true };
  }),
});
