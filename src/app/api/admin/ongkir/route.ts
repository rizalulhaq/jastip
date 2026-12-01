import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';
import { randomUUID } from 'crypto';
import { logActivity } from '@/lib/activity';

export async function GET() {
  await connection();
  try {
    const db = getDb();
    const ongkir = db.prepare('SELECT * FROM ongkir ORDER BY jarak_min ASC').all();
    return NextResponse.json({ success: true, ongkir });
  } catch (error) {
    console.error('Get ongkir error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch ongkir' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();
    const id = randomUUID();

    db.prepare(`
      INSERT INTO ongkir (id, nama, jarak_min, jarak_max, biaya, aktif)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, body.nama, body.jarak_min, body.jarak_max, body.biaya, body.aktif ? 1 : 0);

    logActivity('ongkir_add', `Zona ongkir "${body.nama}" ditambahkan`);
    const ongkir = db.prepare('SELECT * FROM ongkir WHERE id = ?').get(id);
    return NextResponse.json({ success: true, ongkir });
  } catch (error) {
    console.error('Create ongkir error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create ongkir' }, { status: 500 });
  }
}
