import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const db = getDb();
    const order = db.prepare('SELECT order_id, customer_name, status, payment_status, updated_at FROM orders WHERE order_id = ?').get(orderId);

    if (!order) {
      return NextResponse.json({ success: false });
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    return NextResponse.json({ success: false });
  }
}
