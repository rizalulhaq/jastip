import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'jasprek.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initDb(db);
  }
  return db;
}

function initDb(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      nama TEXT NOT NULL,
      deskripsi TEXT,
      harga INTEGER NOT NULL,
      kategori TEXT NOT NULL,
      warung TEXT NOT NULL,
      foto TEXT,
      tersedia INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ongkir (
      id TEXT PRIMARY KEY,
      nama TEXT NOT NULL,
      jarak_min INTEGER NOT NULL DEFAULT 0,
      jarak_max INTEGER NOT NULL,
      biaya INTEGER NOT NULL,
      aktif INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS warung (
      id TEXT PRIMARY KEY,
      nama TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      alamat TEXT,
      no_hp TEXT,
      jam_buka TEXT,
      deskripsi TEXT,
      aktif INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_id TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_address TEXT NOT NULL,
      customer_lat REAL,
      customer_lon REAL,
      notes TEXT,
      items TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      jasa_jasprek INTEGER NOT NULL,
      ongkir INTEGER DEFAULT 0,
      total INTEGER NOT NULL,
      total_payment INTEGER,
      fee INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      payment_status TEXT DEFAULT 'pending',
      payment_method TEXT DEFAULT 'qris',
      payment_number TEXT,
      expired_at TEXT,
      warung TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      paid_at TEXT
    );
  `);

  const count = db.prepare('SELECT COUNT(*) as count FROM ongkir').get() as { count: number };
  if (count.count === 0) {
    const insert = db.prepare('INSERT INTO ongkir (id, nama, jarak_min, jarak_max, biaya) VALUES (?, ?, ?, ?, ?)');
    insert.run('1', 'Dalam 3 km', 0, 3, 0);
    insert.run('2', '3-5 km', 3, 5, 2000);
    insert.run('3', 'Luar 5 km', 5, 10, 5000);
  }
}
