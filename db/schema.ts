import {
  sqliteTable,
  text,
  integer,
} from "drizzle-orm/sqlite-core";

// ─── Users (Admin + Residents) ─────────────────────────────────
export const users = sqliteTable("users", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  unionId: text("unionId").unique(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  avatar: text("avatar"),
  role: text("role", { enum: ["admin", "resident"] }).default("resident").notNull(),
  status: text("status", { enum: ["active", "inactive"] }).default("active").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
  lastSignInAt: integer("lastSignInAt", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Departments ───────────────────────────────────────────────
export const departments = sqliteTable("departments", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  number: text("number").notNull().unique(),
  floor: integer("floor").notNull(),
  description: text("description"),
  status: text("status", { enum: ["occupied", "vacant"] }).default("vacant").notNull(),
  userId: integer("user_id"),
  createdAt: integer("createdAt", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
});

export type Department = typeof departments.$inferSelect;
export type InsertDepartment = typeof departments.$inferInsert;

// ─── Payments ──────────────────────────────────────────────────
export const payments = sqliteTable("payments", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  departmentId: integer("department_id"),
  concept: text("concept").notNull(),
  amount: text("amount").notNull(),
  paymentDate: integer("payment_date", { mode: "timestamp" }),
  dueDate: integer("due_date", { mode: "timestamp" }).notNull(),
  status: text("status", { enum: ["pending", "paid", "overdue"] }).default("pending").notNull(),
  notes: text("notes"),
  createdAt: integer("createdAt", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// ─── Social Areas ──────────────────────────────────────────────
export const socialAreas = sqliteTable("social_areas", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  description: text("description"),
  capacity: integer("capacity"),
  status: text("status", { enum: ["active", "inactive"] }).default("active").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
});

export type SocialArea = typeof socialAreas.$inferSelect;
export type InsertSocialArea = typeof socialAreas.$inferInsert;

// ─── Reservations ──────────────────────────────────────────────
export const reservations = sqliteTable("reservations", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  areaId: integer("area_id").notNull(),
  reservationDate: text("reservation_date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  status: text("status", { enum: ["active", "cancelled", "completed"] }).default("active").notNull(),
  notes: text("notes"),
  createdAt: integer("createdAt", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
});

export type Reservation = typeof reservations.$inferSelect;
export type InsertReservation = typeof reservations.$inferInsert;
