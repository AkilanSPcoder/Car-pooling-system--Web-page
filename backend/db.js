import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'carpooling.db');
const db = new sqlite3.Database(dbPath);

// Helper wrapper functions for async/await
export const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

export const getOne = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

export const initDb = async () => {
  // ── Core Tables ──────────────────────────────────────────────────────────
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uname TEXT,
      mailid TEXT UNIQUE NOT NULL,
      upwd TEXT NOT NULL,
      role TEXT CHECK(role IN ('driver', 'passenger', 'admin')) NOT NULL
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS rides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      driver_email TEXT NOT NULL,
      rstart TEXT,
      rstop TEXT,
      rmid TEXT,
      rseats INTEGER,
      rdate TEXT,
      distance_km REAL DEFAULT 0,
      duration_mins REAL DEFAULT 0,
      fare_per_seat REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ride_id INTEGER NOT NULL,
      passenger_email TEXT NOT NULL,
      passenger_name TEXT NOT NULL,
      pickup_lat REAL,
      pickup_lng REAL,
      booked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT CHECK(status IN ('requested', 'confirmed', 'cancelled', 'completed')) DEFAULT 'requested',
      FOREIGN KEY (ride_id) REFERENCES rides(id)
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ── Enterprise Feature Tables ─────────────────────────────────────────────

  // Reviews & Ratings
  await run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ride_id INTEGER NOT NULL,
      reviewer_email TEXT NOT NULL,
      reviewee_email TEXT NOT NULL,
      rating INTEGER CHECK(rating BETWEEN 1 AND 5) NOT NULL,
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ride_id) REFERENCES rides(id)
    )
  `);

  // Wallets
  await run(`
    CREATE TABLE IF NOT EXISTS wallets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_email TEXT UNIQUE NOT NULL,
      balance REAL DEFAULT 500.0,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Wallet Transactions
  await run(`
    CREATE TABLE IF NOT EXISTS wallet_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_email TEXT NOT NULL,
      amount REAL NOT NULL,
      type TEXT CHECK(type IN ('credit', 'debit')) NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Driver Verifications
  await run(`
    CREATE TABLE IF NOT EXISTS verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_email TEXT UNIQUE NOT NULL,
      id_card_url TEXT,
      license_url TEXT,
      status TEXT CHECK(status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // In-App Messages
  await run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ride_id INTEGER NOT NULL,
      sender_email TEXT NOT NULL,
      receiver_email TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ride_id) REFERENCES rides(id)
    )
  `);

  // Seed default accounts if database is empty
  const userCount = await getOne('SELECT COUNT(*) as count FROM users');
  if (userCount.count === 0) {
    const pwdHash = await bcrypt.hash('password123', 10);
    await run('INSERT INTO users (uname, mailid, upwd, role) VALUES (?, ?, ?, ?)', ['Alex Driver', 'driver@smartpool.com', pwdHash, 'driver']);
    await run('INSERT INTO users (uname, mailid, upwd, role) VALUES (?, ?, ?, ?)', ['Sarah Passenger', 'passenger@smartpool.com', pwdHash, 'passenger']);
    await run('INSERT INTO users (uname, mailid, upwd, role) VALUES (?, ?, ?, ?)', ['System Admin', 'admin@smartpool.com', pwdHash, 'admin']);

    const ride = await run(
      'INSERT INTO rides (driver_email, rstart, rstop, rmid, rseats, rdate, distance_km, duration_mins, fare_per_seat) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['driver@smartpool.com', 'Guindy, Chennai', 'T. Nagar, Chennai', 'Saidapet Metro', 3, '2026-08-28', 8.5, 25, 11]
    );

    await run('INSERT INTO bookings (ride_id, passenger_email, passenger_name, status) VALUES (?, ?, ?, ?)', [
      ride.id, 'passenger@smartpool.com', 'Sarah Passenger', 'requested'
    ]);

    // Seed wallets
    await run('INSERT INTO wallets (user_email, balance) VALUES (?, ?)', ['driver@smartpool.com', 1200.00]);
    await run('INSERT INTO wallets (user_email, balance) VALUES (?, ?)', ['passenger@smartpool.com', 500.00]);
    await run('INSERT INTO wallets (user_email, balance) VALUES (?, ?)', ['admin@smartpool.com', 0.00]);

    console.log('🌱 Default demo accounts, rides, and wallets seeded successfully.');
  }

  console.log('✅ SQLite Database initialized successfully.');
};

export default db;
