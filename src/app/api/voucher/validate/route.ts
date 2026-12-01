import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { validateVoucher } from '@/lib/voucher';

export async function POST(req: NextRequest) {
  try {
    const { kode, subtotal } = await req.json();

    if (typeof kode !== 'string' || typeof subtotal !== 'number') {
      return NextResponse.json(
        { success: false, diskon: 0, tipe: '', nilai: 0, message: 'Parameter tidak lengkap' },
        { status: 400 }
      );
    }

    const db = getDb();
    const hasil = validateVoucher(db, kode, subtotal);

    return NextResponse.json({
      success: hasil.success,
      diskon: hasil.diskon,
      tipe: hasil.tipe,
      nilai: hasil.nilai,
      message: hasil.message,
      kode: hasil.kode,
    });
  } catch (error) {
    console.error('Voucher validate error:', error);
    return NextResponse.json(
      { success: false, diskon: 0, tipe: '', nilai: 0, message: 'Gagal memvalidasi voucher' },
      { status: 500 }
    );
  }
}
