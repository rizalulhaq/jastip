import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';
import { logActivity } from '@/lib/activity';

export async function GET(request: NextRequest) {
  await connection();
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    let query = 'SELECT * FROM orders';
    const conditions: string[] = [];
    const params: any[] = [];

    if (from) {
      conditions.push('created_at >= ?');
      params.push(from);
    }
    if (to) {
      conditions.push('created_at <= ?');
      params.push(to + ' 23:59:59');
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    const orders = db.prepare(query).all(...params) as any[];

    // Build CSV
    const header = 'Order ID,Nama,Telepon,Alamat,Total,Status,Payment Status,Tanggal';
    const rows = orders.map((o) => {
      const tanggal = o.created_at
        ? new Date(o.created_at).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          })
        : '-';
      // Escape fields that may contain commas
      const escape = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
      return [
        escape(o.order_id),
        escape(o.customer_name),
        escape(o.customer_phone),
        escape(o.customer_address),
        o.total,
        escape(o.status),
        escape(o.payment_status),
        escape(tanggal),
      ].join(',');
    });

    const csv = [header, ...rows].join('\n');

    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `jasprek-laporan-${timestamp}.csv`;

    logActivity('export_csv', `Export CSV laporan ${orders.length} pesanan`);

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Export CSV error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal export CSV' },
      { status: 500 }
    );
  }
}
