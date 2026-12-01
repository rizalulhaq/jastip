import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const db = getDb();
    const warung = db.prepare('SELECT * FROM warung ORDER BY created_at DESC').all();
    return NextResponse.json({ success: true, warung });
  } catch (error) {
    console.error('Get admin warung error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch warung' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { nama, slug, alamat, no_hp, jam_buka, deskripsi } = await req.json();
    const db = getDb();

    db.prepare(`
      INSERT INTO warung (id, nama, slug, alamat, no_hp, jam_buka, deskripsi)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), nama, slug, alamat || null, no_hp || null, jam_buka || null, deskripsi || null);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Create warung error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create warung' }, { status: 500 });
  }
}
