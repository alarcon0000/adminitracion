import { createRouter, adminQuery, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { departments, payments, reservations } from "@db/schema";
import { eq } from "drizzle-orm";

export const dashboardRouter = createRouter({
  // ─── Admin Dashboard Stats ─────────────────────────────────
  adminStats: adminQuery.query(async () => {
    const db = getDb();

    const allUsers = await db.query.users.findMany();
    const residents = allUsers.filter((u) => u.role === "resident").length;
    const activeUsers = allUsers.filter((u) => u.status === "active").length;

    const allDepartments = await db.query.departments.findMany();
    const occupiedDepts = allDepartments.filter(
      (d) => d.status === "occupied"
    ).length;
    const vacantDepts = allDepartments.filter(
      (d) => d.status === "vacant"
    ).length;

    const allPayments = await db.query.payments.findMany();
    const pendingPayments = allPayments.filter(
      (p) => p.status === "pending"
    ).length;
    const paidPayments = allPayments.filter(
      (p) => p.status === "paid"
    ).length;
    const overduePayments = allPayments.filter(
      (p) => p.status === "overdue"
    ).length;

    const allReservations = await db.query.reservations.findMany();
    const activeReservations = allReservations.filter(
      (r) => r.status === "active"
    ).length;

    return {
      users: {
        total: allUsers.length,
        residents,
        admins: allUsers.length - residents,
        active: activeUsers,
        inactive: allUsers.length - activeUsers,
      },
      departments: {
        total: allDepartments.length,
        occupied: occupiedDepts,
        vacant: vacantDepts,
      },
      payments: {
        total: allPayments.length,
        pending: pendingPayments,
        paid: paidPayments,
        overdue: overduePayments,
        totalPendingAmount: allPayments
          .filter((p) => p.status === "pending" || p.status === "overdue")
          .reduce((sum, p) => sum + Number(p.amount), 0)
          .toFixed(2),
      },
      reservations: {
        total: allReservations.length,
        active: activeReservations,
      },
    };
  }),

  // ─── Resident Dashboard Stats ──────────────────────────────
  residentStats: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    if (ctx.user.role !== "resident") return null;

    const myPayments = await db.query.payments.findMany({
      where: eq(payments.userId, ctx.user.id),
    });
    const pendingPayments = myPayments.filter(
      (p) => p.status === "pending"
    ).length;
    const overduePayments = myPayments.filter(
      (p) => p.status === "overdue"
    ).length;
    const totalPendingAmount = myPayments
      .filter((p) => p.status === "pending" || p.status === "overdue")
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const myReservations = await db.query.reservations.findMany({
      where: eq(reservations.userId, ctx.user.id),
    });
    const activeReservations = myReservations.filter(
      (r) => r.status === "active"
    ).length;

    const myDepartment = await db.query.departments.findFirst({
      where: eq(departments.userId, ctx.user.id),
    });

    return {
      payments: {
        pending: pendingPayments,
        overdue: overduePayments,
        totalPending: totalPendingAmount.toFixed(2),
      },
      reservations: {
        active: activeReservations,
      },
      department: myDepartment,
    };
  }),
});
