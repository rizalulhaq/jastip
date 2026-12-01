import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { logActivity } from '@/lib/activity';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const db = getDb();

    db.prepare(`
      UPDATE ongkir SET nama = ?, jarak_min = ?, jarak_max = ?, biaya = ?, aktif = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(body.nama, body.jarak_min, body.jarak_max, body.biaya, body.aktif ? 1 : 0, id);

    logActivity('ongkir_edit', `Zona ongkir "${body.nama}" diperbarui`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update ongkir error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    const ongkir = db.prepare('SELECT nama FROM ongkir WHERE id = ?').get(id) as any;
    db.prepare('DELETE FROM ongkir WHERE id = ?').run(id);

    logActivity('ongkir_delete', `Zona ongkir "${ongkir?.nama || id}" dihapus`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete ongkir error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
