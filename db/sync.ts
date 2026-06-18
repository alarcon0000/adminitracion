import { getDb } from "../api/queries/connection";

async function sync() {
  const db = getDb();
  console.log("Syncing database schema...");

  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unionId TEXT UNIQUE,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      avatar TEXT,
      role TEXT NOT NULL DEFAULT 'resident',
      status TEXT NOT NULL DEFAULT 'active',
      createdAt INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updatedAt INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      lastSignInAt INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )
  `);

  // Departments table
  db.run(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number TEXT NOT NULL UNIQUE,
      floor INTEGER NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'vacant',
      user_id INTEGER,
      createdAt INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updatedAt INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )
  `);

  // Payments table
  db.run(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      department_id INTEGER,
      concept TEXT NOT NULL,
      amount TEXT NOT NULL,
      payment_date INTEGER,
      due_date INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT,
      createdAt INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      updatedAt INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )
  `);

  // Social areas table
  db.run(`
    CREATE TABLE IF NOT EXISTS social_areas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      capacity INTEGER,
      status TEXT NOT NULL DEFAULT 'active',
      createdAt INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )
  `);

  // Reservations table
  db.run(`
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      area_id INTEGER NOT NULL,
      reservation_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      notes TEXT,
      createdAt INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    )
  `);

  console.log("Schema synced successfully!");
  process.exit(0);
}

sync();
