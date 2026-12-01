import { NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const db = getDb();

    const popular = db.prepare(`
      SELECT
        json_extract(value, '$.menuId') as menu_id,
        json_extract(value, '$.nama') as nama,
        json_extract(value, '$.harga') as harga,
        json_extract(value, '$.warung') as warung,
        SUM(json_extract(value, '$.qty')) as total_sold
      FROM orders, json_each(orders.items)
      WHERE orders.status != 'dibatalkan'
        AND json_extract(value, '$.menuId') IN (SELECT id FROM products WHERE tersedia = 1)
      GROUP BY menu_id
      ORDER BY total_sold DESC
      LIMIT 6
    `).all();

    return NextResponse.json({ success: true, items: popular });
  } catch (error) {
    console.error('Get popular items error:', error);
    return NextResponse.json({ success: true, items: [] });
  }
}
