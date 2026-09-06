import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const db = getDb();
    const order = db.prepare('SELECT payment_status FROM orders WHERE order_id = ?').get(orderId) as any;

    if (!order) {
      return NextResponse.json({ success: false, status: 'not_found' });
    }

    return NextResponse.json({ success: true, status: order.payment_status });
  } catch (error) {
    return NextResponse.json({ success: false, status: 'error' });
  }
}
