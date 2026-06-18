import { z } from "zod";
import { createRouter, authedQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { payments } from "@db/schema";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const paymentRouter = createRouter({
  list: adminQuery.query(async () => {
    const db = getDb();
    return db.query.payments.findMany({ with: { user: true, department: true }, orderBy: (payments, { desc }) => [desc(payments.createdAt)] });
  }),

  myPayments: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    if (ctx.user.role !== "resident") return [];
    return db.query.payments.findMany({ where: eq(payments.userId, ctx.user.id), with: { department: true }, orderBy: (payments, { desc }) => [desc(payments.dueDate)] });
  }),

  getById: authedQuery.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
    const db = getDb();
    const payment = await db.query.payments.findFirst({ where: eq(payments.id, input.id), with: { user: true, department: true } });
    if (!payment) throw new TRPCError({ code: "NOT_FOUND" });
    if (ctx.user.role === "resident" && payment.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
    return payment;
  }),

  create: adminQuery.input(z.object({
    userId: z.number(), departmentId: z.number().optional(), concept: z.string().min(1),
    amount: z.string().regex(/^\d+(\.\d{1,2})?$/), dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    status: z.enum(["pending", "paid", "overdue"]).default("pending"), notes: z.string().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const [newPayment] = await db.insert(payments).values({
      userId: input.userId, departmentId: input.departmentId, concept: input.concept, amount: input.amount,
      dueDate: new Date(input.dueDate), paymentDate: input.paymentDate ? new Date(input.paymentDate) : undefined,
      status: input.status, notes: input.notes,
    }).returning();
    return db.query.payments.findFirst({ where: eq(payments.id, newPayment.id), with: { user: true, department: true } });
  }),

  update: adminQuery.input(z.object({
    id: z.number(), concept: z.string().min(1).optional(), amount: z.string().regex(/^\d+(\.\d{1,2})?$/).optional(),
    dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
    status: z.enum(["pending", "paid", "overdue"]).optional(), notes: z.string().nullable().optional(),
  })).mutation(async ({ input }) => {
    const db = getDb();
    const { id, dueDate, paymentDate, ...data } = input;
    const updateData: Record<string, unknown> = { ...data };
    if (dueDate !== undefined) updateData.dueDate = new Date(dueDate);
    if (paymentDate !== undefined) updateData.paymentDate = paymentDate ? new Date(paymentDate) : null;
    await db.update(payments).set(updateData).where(eq(payments.id, id));
    return db.query.payments.findFirst({ where: eq(payments.id, id), with: { user: true, department: true } });
  }),

  delete: adminQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.delete(payments).where(eq(payments.id, input.id));
    return { success: true };
  }),

  markAsPaid: adminQuery.input(z.object({ id: z.number(), paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(payments).set({ status: "paid", paymentDate: new Date(input.paymentDate) }).where(eq(payments.id, input.id));
    return db.query.payments.findFirst({ where: eq(payments.id, input.id), with: { user: true, department: true } });
  }),

  stats: adminQuery.query(async () => {
    const db = getDb();
    const allPayments = await db.query.payments.findMany();
    const pending = allPayments.filter((p) => p.status === "pending").length;
    const paid = allPayments.filter((p) => p.status === "paid").length;
    const overdue = allPayments.filter((p) => p.status === "overdue").length;
    const totalPending = allPayments.filter((p) => p.status === "pending" || p.status === "overdue").reduce((sum, p) => sum + Number(p.amount), 0);
    return { pending, paid, overdue, totalPending: totalPending.toFixed(2) };
  }),

  myStats: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    if (ctx.user.role !== "resident") return null;
    const myPayments = await db.query.payments.findMany({ where: eq(payments.userId, ctx.user.id) });
    const pending = myPayments.filter((p) => p.status === "pending").length;
    const paid = myPayments.filter((p) => p.status === "paid").length;
    const overdue = myPayments.filter((p) => p.status === "overdue").length;
    const totalPending = myPayments.filter((p) => p.status === "pending" || p.status === "overdue").reduce((sum, p) => sum + Number(p.amount), 0);
    return { pending, paid, overdue, totalPending: totalPending.toFixed(2) };
  }),
});
