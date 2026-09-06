import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { Pakasir } from 'pakasir-sdk';

const pakasir = new Pakasir({
  slug: 'pesenanmu',
  apikey: process.env.PAKASIR_API_KEY || 'KTCwijRNATgzdPiNmPJnrIWCP0LCSbMA',
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const db = getDb();
    const order = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId) as any;

    if (!order) {
      return NextResponse.json({ success: false, status: 'not_found' });
    }

    // Kalau sudah paid, langsung return
    if (order.payment_status === 'paid') {
      return NextResponse.json({ success: true, status: 'paid' });
    }

    // Poll ke Pakasir API
    try {
      const detail = await pakasir.detailPayment(orderId, order.total_payment || order.total);

      if (detail && (detail as any).status === 'completed') {
        // Update DB
        db.prepare("UPDATE orders SET payment_status = 'paid', status = 'diterima', paid_at = datetime('now'), updated_at = datetime('now') WHERE order_id = ?")
          .run(orderId);
        return NextResponse.json({ success: true, status: 'paid' });
      }
    } catch (error) {
      // Pakasir API error, fallback ke DB status
    }

    return NextResponse.json({ success: true, status: order.payment_status });
  } catch (error) {
    return NextResponse.json({ success: false, status: 'error' });
  }
}
