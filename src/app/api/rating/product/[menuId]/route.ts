import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

interface OrderItem {
  menuId?: string;
}

// GET /api/rating/product/[menuId] - Rating rata-rata untuk satu produk
// Data dihitung dari review pesanan yang memuat produk tersebut (via orders.items).
// Jika belum ada review untuk produk, `average` bernilai null.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ menuId: string }> }
) {
  await connection();
  try {
    const { menuId } = await params;

    if (!menuId) {
      return NextResponse.json(
        { success: false, error: 'menuId wajib diisi' },
        { status: 400 }
      );
    }

    const db = getDb();

    const rows = db
      .prepare(
        `SELECT r.rating AS rating, o.items AS items
         FROM reviews r
         JOIN orders o ON o.order_id = r.order_id`
      )
      .all() as { rating: number; items: string }[];

    const ratings: number[] = [];

    for (const row of rows) {
      try {
        const items = JSON.parse(row.items) as OrderItem[];
        if (Array.isArray(items) && items.some((item) => item?.menuId === menuId)) {
          ratings.push(row.rating);
        }
      } catch {
        // item korup / bukan JSON - lewati
      }
    }

    const total = ratings.length;

    if (total === 0) {
      return NextResponse.json({
        success: true,
        menuId,
        average: null,
        total: 0,
        distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      });
    }

    const distribution: Record<string, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const rating of ratings) {
      if (rating >= 1 && rating <= 5) {
        distribution[String(rating)] += 1;
      }
    }

    const average = Math.round((ratings.reduce((sum, r) => sum + r, 0) / total) * 10) / 10;

    return NextResponse.json({
      success: true,
      menuId,
      average,
      total,
      distribution,
    });
  } catch (error) {
    console.error('Error fetching product rating:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil rating produk' },
      { status: 500 }
    );
  }
}
