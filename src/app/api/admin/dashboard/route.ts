import { NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const db = getDb();

    const today = new Date().toISOString().slice(0, 10);

    // Total pesanan hari ini
    const todayOrdersRow = db
      .prepare("SELECT COUNT(*) as count FROM orders WHERE created_at >= ? AND created_at < date(?, '+1 day')")
      .get(today, today) as { count: number };

    // Omzet hari ini (only paid orders)
    const todayRevenueRow = db
      .prepare("SELECT COALESCE(SUM(total), 0) as revenue FROM orders WHERE created_at >= ? AND created_at < date(?, '+1 day') AND payment_status = 'paid'")
      .get(today, today) as { revenue: number };

    // Pesanan pending
    const pendingRow = db
      .prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'")
      .get() as { count: number };

    // Rating rata-rata
    const avgRatingRow = db
      .prepare("SELECT COALESCE(AVG(rating), 0) as avg_rating FROM reviews")
      .get() as { avg_rating: number };

    // Omzet 7 hari terakhir (bar chart data)
    const weeklyRevenue: { date: string; revenue: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const row = db
        .prepare("SELECT COALESCE(SUM(total), 0) as revenue FROM orders WHERE created_at >= ? AND created_at < date(?, '+1 day') AND payment_status = 'paid'")
        .get(dateStr, dateStr) as { revenue: number };
      weeklyRevenue.push({
        date: dateStr,
        revenue: row.revenue,
      });
    }

    // Status breakdown (pie/donut chart data)
    const statusRows = db
      .prepare("SELECT status, COUNT(*) as count FROM orders GROUP BY status")
      .all() as { status: string; count: number }[];

    const statusBreakdown: Record<string, number> = {};
    statusRows.forEach((row) => {
      statusBreakdown[row.status] = row.count;
    });

    return NextResponse.json({
      success: true,
      todayOrders: todayOrdersRow.count,
      todayRevenue: todayRevenueRow.revenue,
      pendingOrders: pendingRow.count,
      avgRating: Math.round(avgRatingRow.avg_rating * 10) / 10,
      weeklyRevenue,
      statusBreakdown,
    });
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data dashboard' },
      { status: 500 }
    );
  }
}
