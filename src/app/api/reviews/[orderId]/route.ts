import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

// GET /api/reviews/[orderId] - Ambil review berdasarkan order ID
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  await connection();
  try {
    const { orderId } = await params;
    const db = getDb();

    const review = db
      .prepare('SELECT * FROM reviews WHERE order_id = ?')
      .get(orderId);

    if (!review) {
      return NextResponse.json(
        { success: false, error: 'Review tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, review });
  } catch (error) {
    console.error('Error fetching review:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data review' },
      { status: 500 }
    );
  }
}
