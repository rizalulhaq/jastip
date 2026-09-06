import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as any[];

    const parsed = orders.map((o) => ({
      ...o,
      items: JSON.parse(o.items),
    }));

    return NextResponse.json({ success: true, orders: parsed });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 });
  }
}
