import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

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
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      orderId: order.order_id,
      status: order.payment_status,
      totalPayment: order.total_payment || order.total,
      fee: order.fee || 0,
      qrString: order.payment_number,
      txnId: order.txn_id || null,
      expiredAt: order.expired_at,
      estimatedMinutes: order.estimated_minutes || 20,
      order: { ...order, items: JSON.parse(order.items) },
    });
  } catch (error) {
    console.error('Get payment detail error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch payment' }, { status: 500 });
  }
}
