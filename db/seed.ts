import { getDb } from "../api/queries/connection";
import { users, departments, payments, socialAreas, reservations } from "./schema";
import bcrypt from "bcryptjs";

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  // ─── Create Admin ──────────────────────────────────────────
  const adminPassword = await bcrypt.hash("admin123", 10);
  await db.insert(users).values({
    username: "admin",
    password: adminPassword,
    name: "Administrador",
    lastName: "Sistema",
    email: "admin@condominio.com",
    phone: "555-0100",
    role: "admin",
    status: "active",
  });
  console.log("Admin created: admin / admin123");

  // ─── Create Residents ──────────────────────────────────────
  const residentPassword = await bcrypt.hash("residente123", 10);
  const residentsData = [
    { username: "juan.perez", name: "Juan", lastName: "Perez", email: "juan@mail.com", phone: "555-0101" },
    { username: "maria.garcia", name: "Maria", lastName: "Garcia", email: "maria@mail.com", phone: "555-0102" },
    { username: "carlos.lopez", name: "Carlos", lastName: "Lopez", email: "carlos@mail.com", phone: "555-0103" },
    { username: "ana.martinez", name: "Ana", lastName: "Martinez", email: "ana@mail.com", phone: "555-0104" },
    { username: "pedro.sanchez", name: "Pedro", lastName: "Sanchez", email: "pedro@mail.com", phone: "555-0105" },
    { username: "laura.ramos", name: "Laura", lastName: "Ramos", email: "laura@mail.com", phone: "555-0106" },
    { username: "diego.torres", name: "Diego", lastName: "Torres", email: "diego@mail.com", phone: "555-0107" },
    { username: "sofia.morales", name: "Sofia", lastName: "Morales", email: "sofia@mail.com", phone: "555-0108" },
  ];

  for (const r of residentsData) {
    await db.insert(users).values({
      ...r,
      password: residentPassword,
      role: "resident",
      status: "active",
    });
  }
  console.log("8 residents created");

  // ─── Create Departments ────────────────────────────────────
  const deptsData = [
    { number: "101", floor: 1, description: "Departamento 1 hab, 1 bano", status: "occupied" as const, userId: 2 },
    { number: "102", floor: 1, description: "Departamento 2 hab, 1 bano", status: "occupied" as const, userId: 3 },
    { number: "103", floor: 1, description: "Departamento 1 hab, 1 bano", status: "occupied" as const, userId: 4 },
    { number: "201", floor: 2, description: "Departamento 2 hab, 2 banos", status: "occupied" as const, userId: 5 },
    { number: "202", floor: 2, description: "Departamento 3 hab, 2 banos", status: "occupied" as const, userId: 6 },
    { number: "203", floor: 2, description: "Departamento 2 hab, 1 bano", status: "occupied" as const, userId: 7 },
    { number: "301", floor: 3, description: "Penthouse 3 hab, 3 banos", status: "occupied" as const, userId: 8 },
    { number: "302", floor: 3, description: "Penthouse 2 hab, 2 banos", status: "occupied" as const, userId: 9 },
    { number: "303", floor: 3, description: "Departamento 1 hab, 1 bano", status: "vacant" as const },
    { number: "104", floor: 1, description: "Departamento 2 hab, 1 bano", status: "vacant" as const },
    { number: "204", floor: 2, description: "Departamento 3 hab, 2 banos", status: "vacant" as const },
    { number: "304", floor: 3, description: "Penthouse 3 hab, 2 banos", status: "vacant" as const },
  ];

  await db.insert(departments).values(deptsData);
  console.log("12 departments created");

  // ─── Create Payments ───────────────────────────────────────
  const paymentsData = [
    { userId: 2, departmentId: 1, concept: "Expensas Junio 2026", amount: "150.00", dueDate: new Date("2026-06-30"), status: "pending" as const },
    { userId: 2, departmentId: 1, concept: "Expensas Mayo 2026", amount: "150.00", dueDate: new Date("2026-05-31"), status: "paid" as const, paymentDate: new Date("2026-05-15") },
    { userId: 2, departmentId: 1, concept: "Expensas Abril 2026", amount: "150.00", dueDate: new Date("2026-04-30"), status: "paid" as const, paymentDate: new Date("2026-04-20") },
    { userId: 3, departmentId: 2, concept: "Expensas Junio 2026", amount: "200.00", dueDate: new Date("2026-06-30"), status: "pending" as const },
    { userId: 3, departmentId: 2, concept: "Expensas Mayo 2026", amount: "200.00", dueDate: new Date("2026-05-31"), status: "paid" as const, paymentDate: new Date("2026-05-20") },
    { userId: 4, departmentId: 3, concept: "Expensas Junio 2026", amount: "120.00", dueDate: new Date("2026-06-30"), status: "overdue" as const },
    { userId: 4, departmentId: 3, concept: "Expensas Mayo 2026", amount: "120.00", dueDate: new Date("2026-05-31"), status: "paid" as const, paymentDate: new Date("2026-05-10") },
    { userId: 5, departmentId: 4, concept: "Expensas Junio 2026", amount: "250.00", dueDate: new Date("2026-06-30"), status: "pending" as const },
    { userId: 5, departmentId: 4, concept: "Expensas Mayo 2026", amount: "250.00", dueDate: new Date("2026-05-31"), status: "paid" as const, paymentDate: new Date("2026-05-25") },
    { userId: 6, departmentId: 5, concept: "Expensas Junio 2026", amount: "300.00", dueDate: new Date("2026-06-30"), status: "pending" as const },
    { userId: 7, departmentId: 6, concept: "Expensas Junio 2026", amount: "180.00", dueDate: new Date("2026-06-30"), status: "paid" as const, paymentDate: new Date("2026-06-05") },
    { userId: 8, departmentId: 7, concept: "Expensas Junio 2026", amount: "350.00", dueDate: new Date("2026-06-30"), status: "pending" as const },
    { userId: 9, departmentId: 8, concept: "Expensas Junio 2026", amount: "280.00", dueDate: new Date("2026-06-30"), status: "pending" as const },
    { userId: 9, departmentId: 8, concept: "Expensas Mayo 2026", amount: "280.00", dueDate: new Date("2026-05-31"), status: "paid" as const, paymentDate: new Date("2026-05-28") },
  ];

  await db.insert(payments).values(paymentsData);
  console.log("15 payments created");

  // ─── Create Social Areas ───────────────────────────────────
  const areasData = [
    { name: "Salon de Eventos", description: "Salon amplio para eventos sociales, capacidad 50 personas. Incluye mesas, sillas y sistema de sonido.", capacity: 50, status: "active" as const },
    { name: "Churrasquera", description: "Area de parrilla con mesas, 4 parrillas individuales y asador.", capacity: 30, status: "active" as const },
    { name: "Piscina", description: "Piscina semi-olimpica con area de reposo y duchas.", capacity: 25, status: "active" as const },
    { name: "Terraza", description: "Terraza panoramica con vista a la ciudad, ideal para reuniones.", capacity: 20, status: "active" as const },
  ];

  await db.insert(socialAreas).values(areasData);
  console.log("4 social areas created");

  // ─── Create Reservations ───────────────────────────────────
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const fmtDate = (d: Date) => d.toISOString().split("T")[0];

  const reservationsData = [
    { userId: 2, areaId: 1, reservationDate: fmtDate(tomorrow), startTime: "18:00:00", endTime: "22:00:00", status: "active" as const, notes: "Cumpleanos familiar" },
    { userId: 3, areaId: 2, reservationDate: fmtDate(tomorrow), startTime: "12:00:00", endTime: "16:00:00", status: "active" as const, notes: "Asado con amigos" },
    { userId: 4, areaId: 3, reservationDate: fmtDate(nextWeek), startTime: "10:00:00", endTime: "14:00:00", status: "active" as const, notes: "Clase de natacion" },
    { userId: 5, areaId: 4, reservationDate: fmtDate(nextWeek), startTime: "19:00:00", endTime: "23:00:00", status: "active" as const, notes: "Cena de trabajo" },
    { userId: 6, areaId: 1, reservationDate: fmtDate(today), startTime: "15:00:00", endTime: "19:00:00", status: "active" as const, notes: "Reunion de vecinos" },
  ];

  await db.insert(reservations).values(reservationsData);
  console.log("5 reservations created");

  console.log("Seeding complete!");
  process.exit(0);
}

seed();
