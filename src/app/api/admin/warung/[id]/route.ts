import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { nama, slug, alamat, no_hp, jam_buka, deskripsi, aktif } = await req.json();
    const db = getDb();

    db.prepare(`
      UPDATE warung SET nama = ?, slug = ?, alamat = ?, no_hp = ?, jam_buka = ?, deskripsi = ?, aktif = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(nama, slug, alamat || null, no_hp || null, jam_buka || null, deskripsi || null, aktif ? 1 : 0, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update warung error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update warung' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();
    db.prepare('DELETE FROM warung WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete warung error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete warung' }, { status: 500 });
  }
}
