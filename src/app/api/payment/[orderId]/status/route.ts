import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';
import { checkGopayPayment } from '@/lib/gopay';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  await connection();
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

    // Cek mutasi GoPay merchant via nominal + trx_id (anti klaim ganda)
    if (order.txn_id) {
      try {
        // ?fresh=1 → tembus cache gateway (tombol "Cek Pembayaran" manual)
        const forceFresh = req.nextUrl.searchParams.get('fresh') === '1';
        // Batasi klaim: hanya mutasi sejak order dibuat (created_at = UTC di SQLite)
        const startedAt = order.created_at
          ? new Date(`${order.created_at.replace(' ', 'T')}Z`).toISOString()
          : undefined;
        const hasil = await checkGopayPayment(order.total, order.txn_id, forceFresh, startedAt);

        if (hasil.paid) {
          db.prepare("UPDATE orders SET payment_status = 'paid', status = 'diterima', paid_at = datetime('now'), updated_at = datetime('now') WHERE order_id = ?")
            .run(orderId);
          return NextResponse.json({ success: true, status: 'paid' });
        }
      } catch (error: any) {
        console.error('Payment status check error:', error?.message || error);
      }
    }

    return NextResponse.json({ success: true, status: order.payment_status });
  } catch (error) {
    console.error('Get payment status error:', error);
    return NextResponse.json({ success: false, status: 'error' });
  }
}
