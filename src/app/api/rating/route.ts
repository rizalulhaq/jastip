import { NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

// GET /api/rating - Rating rata-rata & distribusi dari semua review
export async function GET() {
  await connection();
  try {
    const db = getDb();

    const stats = db
      .prepare('SELECT COUNT(*) AS total, COALESCE(AVG(rating), 0) AS average FROM reviews')
      .get() as { total: number; average: number };

    const rows = db
      .prepare('SELECT rating, COUNT(*) AS count FROM reviews GROUP BY rating')
      .all() as { rating: number; count: number }[];

    const distribution: Record<string, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const row of rows) {
      if (row.rating >= 1 && row.rating <= 5) {
        distribution[String(row.rating)] = row.count;
      }
    }

    const total = stats.total;
    const average = total > 0 ? Math.round(stats.average * 10) / 10 : 0;

    return NextResponse.json({
      success: true,
      average,
      total,
      distribution,
    });
  } catch (error) {
    console.error('Error fetching rating:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data rating' },
      { status: 500 }
    );
  }
}
