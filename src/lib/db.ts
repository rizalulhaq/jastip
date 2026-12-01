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
      paid_at TEXT,
      estimated_minutes INTEGER
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL UNIQUE,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      description TEXT NOT NULL,
      admin_user TEXT DEFAULT 'admin',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vouchers (
      id TEXT PRIMARY KEY,
      kode TEXT UNIQUE NOT NULL,
      tipe TEXT NOT NULL, -- 'percent' atau 'amount'
      nilai INTEGER NOT NULL, -- percent: 10 = 10%, amount: 5000 = Rp5000
      min_belanja INTEGER DEFAULT 0,
      maks_diskon INTEGER,
      aktif INTEGER DEFAULT 1,
      kuota INTEGER, -- null = unlimited
      terpakai INTEGER DEFAULT 0,
      berlaku_sampai TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Migration: tambahkan kolom admin_notes jika belum ada
  const orderColumns = db.prepare("PRAGMA table_info(orders)").all() as { name: string }[];
  const hasAdminNotes = orderColumns.some((col) => col.name === 'admin_notes');
  if (!hasAdminNotes) {
    db.exec("ALTER TABLE orders ADD COLUMN admin_notes TEXT");
  }

  const count = db.prepare('SELECT COUNT(*) as count FROM ongkir').get() as { count: number };
  if (count.count === 0) {
    const insert = db.prepare('INSERT INTO ongkir (id, nama, jarak_min, jarak_max, biaya) VALUES (?, ?, ?, ?, ?)');
    insert.run('1', 'Dalam 3 km', 0, 3, 0);
    insert.run('2', '3-5 km', 3, 5, 2000);
    insert.run('3', 'Luar 5 km', 5, 10, 5000);
  }

  // Migration: tambah kolom estimated_minutes jika belum ada
  try {
    const columns = db.prepare("PRAGMA table_info(orders)").all() as { name: string }[];
    const hasColumn = columns.some((col) => col.name === 'estimated_minutes');
    if (!hasColumn) {
      db.exec('ALTER TABLE orders ADD COLUMN estimated_minutes INTEGER');
    }
  } catch {
    //-ignore - kolom mungkin sudah ada
  }

  // Migration: tambah kolom txn_id (trx gateway GoPay) jika belum ada
  try {
    const columns = db.prepare("PRAGMA table_info(orders)").all() as { name: string }[];
    const hasTxnId = columns.some((col) => col.name === 'txn_id');
    if (!hasTxnId) {
      db.exec('ALTER TABLE orders ADD COLUMN txn_id TEXT');
    }
  } catch {
    // ignore
  }

  // Migration: kolom voucher (kode promo + diskon) pada orders jika belum ada
  try {
    const columns = db.prepare("PRAGMA table_info(orders)").all() as { name: string }[];
    const hasVoucherKode = columns.some((col) => col.name === 'voucher_kode');
    if (!hasVoucherKode) {
      db.exec('ALTER TABLE orders ADD COLUMN voucher_kode TEXT');
    }
    const hasDiskon = columns.some((col) => col.name === 'diskon');
    if (!hasDiskon) {
      db.exec('ALTER TABLE orders ADD COLUMN diskon INTEGER DEFAULT 0');
    }
  } catch {
    // ignore - kolom mungkin sudah ada
  }

  // Migration: kolom payment_provider ('gopay') jika belum ada
  try {
    const columns = db.prepare("PRAGMA table_info(orders)").all() as { name: string }[];
    const hasProvider = columns.some((col) => col.name === 'payment_provider');
    if (!hasProvider) {
      db.exec("ALTER TABLE orders ADD COLUMN payment_provider TEXT DEFAULT 'gopay'");
    }
  } catch {
    // ignore - kolom mungkin sudah ada
  }
}
