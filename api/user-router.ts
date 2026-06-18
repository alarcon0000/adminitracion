import { z } from "zod";
import bcrypt from "bcryptjs";
import { createRouter, authedQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { users } from "@db/schema";
import { eq, like, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const userRouter = createRouter({
  list: adminQuery.query(async () => {
    const db = getDb();
    const allUsers = await db.query.users.findMany({ orderBy: (users, { desc }) => [desc(users.createdAt)] });
    return allUsers.map((u) => ({
      id: u.id, name: u.name, lastName: u.lastName, username: u.username,
      email: u.email, phone: u.phone, role: u.role, status: u.status, createdAt: u.createdAt,
    }));
  }),

  getById: authedQuery.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
    const db = getDb();
    if (ctx.user.role === "resident" && ctx.user.id !== input.id) throw new TRPCError({ code: "FORBIDDEN" });
    const user = await db.query.users.findFirst({ where: eq(users.id, input.id) });
    if (!user) throw new TRPCError({ code: "NOT_FOUND" });
    return { id: user.id, name: user.name, lastName: user.lastName, username: user.username, email: user.email, phone: user.phone, role: user.role, status: user.status, createdAt: user.createdAt };
  }),

  search: adminQuery.input(z.object({ query: z.string() })).query(async ({ input }) => {
    const db = getDb();
    return db.select().from(users).where(or(
      like(users.name, `%${input.query}%`), like(users.lastName, `%${input.query}%`),
      like(users.username, `%${input.query}%`), like(users.email, `%${input.query}%`)
    ));
  }),

  create: adminQuery.input(z.object({
    name: z.string().min(1), lastName: z.string().min(1), username: z.string().min(3),
    email: z.string().email(), password: z.string().min(6), phone: z.string().optional(),
    role: z.enum(["admin", "resident"]).default("resident"),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const existing = await db.query.users.findFirst({ where: or(eq(users.username, input.username), eq(users.email, input.email)) });
    if (existing) throw new TRPCError({ code: "CONFLICT", message: "Username o email ya existe" });
    const hashedPassword = await bcrypt.hash(input.password, 10);
    const [newUser] = await db.insert(users).values({ ...input, password: hashedPassword, status: "active" }).returning();
    return newUser;
  }),

  update: authedQuery.input(z.object({
    id: z.number(), name: z.string().min(1).optional(), lastName: z.string().min(1).optional(),
    email: z.string().email().optional(), phone: z.string().optional(),
    role: z.enum(["admin", "resident"]).optional(), status: z.enum(["active", "inactive"]).optional(),
    password: z.string().min(6).optional(),
  })).mutation(async ({ input, ctx }) => {
    const db = getDb();
    const { id, password, ...data } = input;
    if (ctx.user.role === "resident" && ctx.user.id !== id) throw new TRPCError({ code: "FORBIDDEN" });
    if (ctx.user.role === "resident") { delete (data as Record<string, unknown>).role; delete (data as Record<string, unknown>).status; }
    const updateData: Record<string, unknown> = { ...data };
    if (password) updateData.password = await bcrypt.hash(password, 10);
    await db.update(users).set(updateData).where(eq(users.id, id));
    return db.query.users.findFirst({ where: eq(users.id, id) });
  }),

  delete: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(users).where(eq(users.id, input.id));
    return { success: true };
  }),

  toggleStatus: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    const user = await db.query.users.findFirst({ where: eq(users.id, input.id) });
    if (!user) throw new TRPCError({ code: "NOT_FOUND" });
    const newStatus = user.status === "active" ? "inactive" : "active";
    await db.update(users).set({ status: newStatus }).where(eq(users.id, input.id));
    return { success: true, status: newStatus };
  }),

  residents: adminQuery.query(async () => {
    const db = getDb();
    return db.query.users.findMany({ where: eq(users.role, "resident"), orderBy: (users, { asc }) => [asc(users.name)] });
  }),
});
