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
    const order = db
      .prepare('SELECT items FROM orders WHERE order_id = ?')
      .get(orderId) as { items: string } | undefined;

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order tidak ditemukan' },
        { status: 404 }
      );
    }

    const items = JSON.parse(order.items);

    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error('Get repeat order error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data order' },
      { status: 500 }
    );
  }
}
