import { NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const db = getDb();
    const warung = db.prepare('SELECT id, nama, slug, alamat, no_hp, jam_buka, deskripsi FROM warung WHERE aktif = 1 ORDER BY nama').all();
    return NextResponse.json({ success: true, warung });
  } catch (error) {
    console.error('Get warung error:', error);
    return NextResponse.json({ success: true, warung: [] });
  }
}
