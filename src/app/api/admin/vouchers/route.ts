import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';
import { randomUUID } from 'crypto';
import { logActivity } from '@/lib/activity';
import { normalizeKode, validasiInputVoucher, toAktif } from '@/lib/voucher';

export async function GET() {
  await connection();
  try {
    const db = getDb();
    const vouchers = db.prepare('SELECT * FROM vouchers ORDER BY created_at DESC').all();
    return NextResponse.json({ success: true, vouchers });
  } catch (error) {
    console.error('Get vouchers error:', error);
    return NextResponse.json({ success: false, error: 'Gagal mengambil data voucher' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const errorMsg = validasiInputVoucher(body);
    if (errorMsg) {
      return NextResponse.json({ success: false, error: errorMsg }, { status: 400 });
    }

    const db = getDb();
    const kode = normalizeKode(body.kode);

    const exists = db.prepare('SELECT id FROM vouchers WHERE UPPER(kode) = ?').get(kode);
    if (exists) {
      return NextResponse.json({ success: false, error: 'Kode voucher sudah dipakai' }, { status: 409 });
    }

    const id = randomUUID();
    db.prepare(`
      INSERT INTO vouchers (id, kode, tipe, nilai, min_belanja, maks_diskon, aktif, kuota, berlaku_sampai)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      kode,
      body.tipe,
      Math.round(Number(body.nilai)),
      body.min_belanja === undefined || body.min_belanja === null || body.min_belanja === '' ? 0 : Math.round(Number(body.min_belanja)),
      body.maks_diskon === undefined || body.maks_diskon === null || body.maks_diskon === '' ? null : Math.round(Number(body.maks_diskon)),
      toAktif(body.aktif ?? true),
      body.kuota === undefined || body.kuota === null || body.kuota === '' ? null : Math.round(Number(body.kuota)),
      body.berlaku_sampai || null
    );

    logActivity('voucher_add', `Voucher "${kode}" dibuat`);
    const voucher = db.prepare('SELECT * FROM vouchers WHERE id = ?').get(id);
    return NextResponse.json({ success: true, voucher });
  } catch (error) {
    console.error('Create voucher error:', error);
    return NextResponse.json({ success: false, error: 'Gagal membuat voucher' }, { status: 500 });
  }
}
