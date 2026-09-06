import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { Pakasir } from 'pakasir-sdk';

const pakasir = new Pakasir({
  slug: 'pesenanmu',
  apikey: process.env.PAKASIR_API_KEY || 'KTCwijRNATgzdPiNmPJnrIWCP0LCSbMA',
});

export async function POST(req: NextRequest) {
  try {
    const { orderId, amount, items, customerData } = await req.json();
    const db = getDb();

    const payment = await pakasir.createPayment('qris', orderId, amount.total);

    db.prepare(`
      INSERT INTO orders (id, order_id, customer_name, customer_phone, customer_address, customer_lat, customer_lon, notes, items, subtotal, jasa_jasprek, ongkir, total, total_payment, fee, status, payment_status, payment_method, payment_number, expired_at, warung)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      orderId,
      customerData.nama,
      customerData.noHP,
      customerData.alamat,
      customerData.latitude || null,
      customerData.longitude || null,
      customerData.catatan || null,
      JSON.stringify(items),
      amount.subtotal,
      amount.jasa,
      amount.ongkir,
      amount.total,
      payment.total_payment,
      payment.fee,
      'pending',
      'pending',
      'qris',
      payment.payment_number,
      new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      items[0]?.warung || 'geprek-bu-choy'
    );

    return NextResponse.json({
      success: true,
      orderId,
      qrString: payment.payment_number,
      totalPayment: payment.total_payment,
      fee: payment.fee,
      expiredAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });
  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json({ success: false, error: 'Payment creation failed' }, { status: 500 });
  }
}
