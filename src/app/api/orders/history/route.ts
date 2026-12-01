import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');

    if (!phone || phone.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Nomor HP harus diisi' },
        { status: 400 }
      );
    }

    // Normalize phone: remove spaces, dashes, and ensure consistent format
    const normalizedPhone = phone.replace(/[\s-]/g, '');

    const db = getDb();
    const orders = db
      .prepare(
        `SELECT * FROM orders
         WHERE REPLACE(REPLACE(customer_phone, ' ', ''), '-', '') = ?
         ORDER BY created_at DESC`
      )
      .all(normalizedPhone) as any[];

    const parsed = orders.map((o) => ({
      ...o,
      items: JSON.parse(o.items),
    }));

    return NextResponse.json({ success: true, orders: parsed });
  } catch (error) {
    console.error('Get order history error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil riwayat pesanan' },
      { status: 500 }
    );
  }
}
