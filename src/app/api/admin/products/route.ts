import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';
import { randomUUID } from 'crypto';
import { logActivity } from '@/lib/activity';

export async function GET() {
  await connection();
  try {
    const db = getDb();
    const products = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();
    const id = randomUUID();

    db.prepare(`
      INSERT INTO products (id, nama, deskripsi, harga, kategori, warung, foto, tersedia)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, body.nama, body.deskripsi, body.harga, body.kategori, body.warung, body.foto || null, body.tersedia ? 1 : 0);

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    logActivity('product_add', `Produk baru "${body.nama}" ditambahkan`);
    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create product' }, { status: 500 });
  }
}
