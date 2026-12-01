import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { logActivity } from '@/lib/activity';
import { normalizeKode, validasiInputVoucher, toAktif, type Voucher } from '@/lib/voucher';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const db = getDb();

    const existing = db.prepare('SELECT * FROM vouchers WHERE id = ?').get(id) as Voucher | undefined;
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Voucher tidak ditemukan' }, { status: 404 });
    }

    const merged: Record<string, unknown> = { ...existing, ...body };
    const errorMsg = validasiInputVoucher(merged);
    if (errorMsg) {
      return NextResponse.json({ success: false, error: errorMsg }, { status: 400 });
    }

    const kode = normalizeKode(merged.kode);
    const duplikat = db
      .prepare('SELECT id FROM vouchers WHERE UPPER(kode) = ? AND id != ?')
      .get(kode, id);
    if (duplikat) {
      return NextResponse.json({ success: false, error: 'Kode voucher sudah dipakai' }, { status: 409 });
    }

    db.prepare(`
      UPDATE vouchers
      SET kode = ?, tipe = ?, nilai = ?, min_belanja = ?, maks_diskon = ?, aktif = ?, kuota = ?, berlaku_sampai = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      kode,
      merged.tipe,
      Math.round(Number(merged.nilai)),
      merged.min_belanja === undefined || merged.min_belanja === null || merged.min_belanja === '' ? 0 : Math.round(Number(merged.min_belanja)),
      merged.maks_diskon === undefined || merged.maks_diskon === null || merged.maks_diskon === '' ? null : Math.round(Number(merged.maks_diskon)),
      toAktif(merged.aktif),
      merged.kuota === undefined || merged.kuota === null || merged.kuota === '' ? null : Math.round(Number(merged.kuota)),
      merged.berlaku_sampai || null,
      id
    );

    logActivity('voucher_edit', `Voucher "${kode}" diperbarui`);
    const voucher = db.prepare('SELECT * FROM vouchers WHERE id = ?').get(id);
    return NextResponse.json({ success: true, voucher });
  } catch (error) {
    console.error('Update voucher error:', error);
    return NextResponse.json({ success: false, error: 'Gagal memperbarui voucher' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    const voucher = db.prepare('SELECT kode FROM vouchers WHERE id = ?').get(id) as { kode: string } | undefined;
    if (!voucher) {
      return NextResponse.json({ success: false, error: 'Voucher tidak ditemukan' }, { status: 404 });
    }

    db.prepare('DELETE FROM vouchers WHERE id = ?').run(id);

    logActivity('voucher_delete', `Voucher "${voucher.kode}" dihapus`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete voucher error:', error);
    return NextResponse.json({ success: false, error: 'Gagal menghapus voucher' }, { status: 500 });
  }
}
