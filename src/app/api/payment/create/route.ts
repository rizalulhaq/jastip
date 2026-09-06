import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { orderId, amount, items, customerData } = await req.json();
    const db = getDb();

    db.prepare(`
      INSERT INTO orders (id, order_id, customer_name, customer_phone, customer_address, notes, items, subtotal, jasa_jasprek, ongkir, total, status, payment_status, payment_method, warung)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      orderId,
      customerData.nama,
      customerData.noHP,
      customerData.alamat,
      customerData.catatan || null,
      JSON.stringify(items),
      amount.subtotal,
      amount.jasa,
      amount.ongkir,
      amount.total,
      'pending',
      'pending',
      'qris',
      items[0]?.warung || 'geprek-bu-choy'
    );

    return NextResponse.json({
      success: true,
      orderId,
      qrString: `https://app.pakasir.com/pay/pesenanmu/${orderId}`,
      totalPayment: amount.total,
      fee: Math.round(amount.total * 0.007),
      expiredAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });
  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json({ success: false, error: 'Payment creation failed' }, { status: 500 });
  }
}
