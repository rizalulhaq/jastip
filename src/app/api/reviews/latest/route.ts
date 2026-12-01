import { NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

// GET /api/reviews/latest - Ambil 6 review terbaru yang punya komentar (untuk testimoni homepage)
export async function GET() {
  await connection();
  try {
    const db = getDb();

    const reviews = db
      .prepare(
        `SELECT id, order_id, rating, comment, customer_name, created_at
         FROM reviews
         WHERE comment IS NOT NULL AND comment != ''
         ORDER BY created_at DESC
         LIMIT 6`
      )
      .all();

    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error('Error fetching latest reviews:', error);
    return NextResponse.json({ success: true, reviews: [] });
  }
}
