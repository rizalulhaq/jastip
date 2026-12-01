import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
  await connection();
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);

    // Pagination params
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const status = searchParams.get('status');

    // Build query
    let countQuery = 'SELECT COUNT(*) as count FROM orders';
    let dataQuery = 'SELECT * FROM orders';
    const conditions: string[] = [];
    const params: any[] = [];

    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (conditions.length > 0) {
      const where = ' WHERE ' + conditions.join(' AND ');
      countQuery += where;
      dataQuery += where;
    }

    // Get total count
    const countResult = db.prepare(countQuery).get(...params) as { count: number };
    const total = countResult.count;
    const totalPages = Math.ceil(total / limit);

    // Get paginated data
    dataQuery += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const offset = (page - 1) * limit;
    const orders = db.prepare(dataQuery).all(...params, limit, offset) as any[];

    const parsed = orders.map((o) => ({
      ...o,
      items: JSON.parse(o.items),
    }));

    return NextResponse.json({
      success: true,
      orders: parsed,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    console.error('Get admin orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data pesanan' },
      { status: 500 }
    );
  }
}
