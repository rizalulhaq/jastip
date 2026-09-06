import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { order_id, status, completed_at } = body;
    const db = getDb();

    const order = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(order_id) as any;

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' });
    }

    if (status === 'completed') {
      db.prepare("UPDATE orders SET payment_status = 'paid', status = 'diterima', paid_at = ?, updated_at = datetime('now') WHERE order_id = ?")
        .run(completed_at || new Date().toISOString(), order_id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ success: false, error: 'Webhook processing failed' }, { status: 500 });
  }
}
