import { relations } from "drizzle-orm";
import { users, departments, payments, socialAreas, reservations } from "./schema";

export const usersRelations = relations(users, ({ one, many }) => ({
  department: one(departments, {
    fields: [users.id],
    references: [departments.userId],
  }),
  payments: many(payments),
  reservations: many(reservations),
}));

export const departmentsRelations = relations(departments, ({ one, many }) => ({
  resident: one(users, {
    fields: [departments.userId],
    references: [users.id],
  }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(users, {
    fields: [payments.userId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [payments.departmentId],
    references: [departments.id],
  }),
}));

export const socialAreasRelations = relations(socialAreas, ({ many }) => ({
  reservations: many(reservations),
}));

export const reservationsRelations = relations(reservations, ({ one }) => ({
  user: one(users, {
    fields: [reservations.userId],
    references: [users.id],
  }),
  area: one(socialAreas, {
    fields: [reservations.areaId],
    references: [socialAreas.id],
  }),
}));
