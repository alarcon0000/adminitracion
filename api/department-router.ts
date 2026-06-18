import { z } from "zod";
import { createRouter, authedQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { departments } from "@db/schema";
import { eq, like } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const departmentRouter = createRouter({
  list: authedQuery.query(async () => {
    const db = getDb();
    return db.query.departments.findMany({ with: { resident: true }, orderBy: (departments, { asc }) => [asc(departments.number)] });
  }),

  getById: authedQuery.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
    const db = getDb();
    const dept = await db.query.departments.findFirst({ where: eq(departments.id, input.id), with: { resident: true } });
    if (!dept) throw new TRPCError({ code: "NOT_FOUND" });
    if (ctx.user.role === "resident" && dept.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
    return dept;
  }),

  myDepartment: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    if (ctx.user.role !== "resident") return null;
    return db.query.departments.findFirst({ where: eq(departments.userId, ctx.user.id), with: { resident: true } });
  }),

  create: adminQuery.input(z.object({
    number: z.string().min(1), floor: z.number().min(0), description: z.string().optional(), userId: z.number().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const existing = await db.query.departments.findFirst({ where: eq(departments.number, input.number) });
    if (existing) throw new TRPCError({ code: "CONFLICT", message: "El numero de departamento ya existe" });
    const status = input.userId ? "occupied" : "vacant";
    const [newDept] = await db.insert(departments).values({ ...input, status }).returning();
    return db.query.departments.findFirst({ where: eq(departments.id, newDept.id), with: { resident: true } });
  }),

  update: adminQuery.input(z.object({
    id: z.number(), number: z.string().min(1).optional(), floor: z.number().min(0).optional(),
    description: z.string().optional(), userId: z.number().nullable().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, userId, ...data } = input;
    const updateData: Record<string, unknown> = { ...data };
    if (userId !== undefined) { updateData.userId = userId; updateData.status = userId ? "occupied" : "vacant"; }
    await db.update(departments).set(updateData).where(eq(departments.id, id));
    return db.query.departments.findFirst({ where: eq(departments.id, id), with: { resident: true } });
  }),

  delete: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(departments).where(eq(departments.id, input.id));
    return { success: true };
  }),

  assignResident: adminQuery.input(z.object({ departmentId: z.number(), userId: z.number().nullable() })).mutation(async ({ input }) => {
    const db = getDb();
    if (input.userId) {
      const existing = await db.query.departments.findFirst({ where: eq(departments.userId, input.userId) });
      if (existing && existing.id !== input.departmentId) {
        await db.update(departments).set({ userId: null, status: "vacant" }).where(eq(departments.id, existing.id));
      }
    }
    await db.update(departments).set({ userId: input.userId, status: input.userId ? "occupied" : "vacant" }).where(eq(departments.id, input.departmentId));
    return db.query.departments.findFirst({ where: eq(departments.id, input.departmentId), with: { resident: true } });
  }),

  search: adminQuery.input(z.object({ query: z.string() })).query(async ({ input }) => {
    const db = getDb();
    return db.select().from(departments).where(like(departments.number, `%${input.query}%`));
  }),
});
