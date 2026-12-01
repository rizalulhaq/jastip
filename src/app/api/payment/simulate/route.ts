import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { orderId } = await req.json();
    const db = getDb();
    const order = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId) as any;

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' });
    }

    // Update DB langsung (untuk testing local)
    db.prepare("UPDATE orders SET payment_status = 'paid', status = 'diterima', paid_at = datetime('now'), updated_at = datetime('now') WHERE order_id = ?")
      .run(orderId);

    return NextResponse.json({ success: true, message: `Order ${orderId} marked as paid` });
  } catch (error) {
    console.error('Simulation error:', error);
    return NextResponse.json({ success: false, error: 'Simulation failed' }, { status: 500 });
  }
}
