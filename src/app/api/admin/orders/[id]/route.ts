import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';
import { logActivity } from '@/lib/activity';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();
  try {
    const { id } = await params;
    const db = getDb();
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as any;

    if (!order) {
      return NextResponse.json({ success: false });
    }

    return NextResponse.json({ success: true, order: { ...order, items: JSON.parse(order.items) } });
  } catch (error) {
    console.error('Get admin order error:', error);
    return NextResponse.json({ success: false });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const db = getDb();

    if (body.payment_status === 'paid') {
      db.prepare("UPDATE orders SET payment_status = 'paid', paid_at = datetime('now'), updated_at = datetime('now') WHERE id = ?").run(id);
      const order = db.prepare('SELECT order_id FROM orders WHERE id = ?').get(id) as any;
      logActivity('payment_mark_paid', `Pesanan #${order?.order_id || id} ditandai sudah bayar`);
    } else if (body.status) {
      db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(body.status, id);
      const order = db.prepare('SELECT order_id FROM orders WHERE id = ?').get(id) as any;
      logActivity('order_status_update', `Status pesanan #${order?.order_id || id} diubah ke "${body.status}"`);
    } else if (body.admin_notes !== undefined) {
      db.prepare("UPDATE orders SET admin_notes = ?, updated_at = datetime('now') WHERE id = ?").run(body.admin_notes, id);
      const order = db.prepare('SELECT order_id FROM orders WHERE id = ?').get(id) as any;
      logActivity('admin_notes_update', `Catatan admin pada pesanan #${order?.order_id || id} diperbarui`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
