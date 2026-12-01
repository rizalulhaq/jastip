import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';

// POST /api/reviews - Submit review baru
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, rating, comment, customerName, customerPhone } = body;

    if (!orderId || !rating || !customerName || !customerPhone) {
      return NextResponse.json(
        { success: false, error: 'Field wajib tidak lengkap' },
        { status: 400 }
      );
    }

    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating harus antara 1 dan 5' },
        { status: 400 }
      );
    }

    const db = getDb();

    // Cek apakah order ada dan statusnya selesai
    const order = db
      .prepare('SELECT order_id, status FROM orders WHERE order_id = ?')
      .get(orderId) as { order_id: string; status: string } | undefined;

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order tidak ditemukan' },
        { status: 404 }
      );
    }

    if (order.status !== 'selesai') {
      return NextResponse.json(
        { success: false, error: 'Hanya bisa review untuk pesanan yang sudah selesai' },
        { status: 400 }
      );
    }

    // Cek apakah sudah ada review
    const existingReview = db
      .prepare('SELECT id FROM reviews WHERE order_id = ?')
      .get(orderId);

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: 'Pesanan ini sudah direview' },
        { status: 400 }
      );
    }

    // Generate ID unik
    const id = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    // Insert review
    db.prepare(
      'INSERT INTO reviews (id, order_id, rating, comment, customer_name, customer_phone) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, orderId, rating, comment || null, customerName, customerPhone);

    return NextResponse.json({
      success: true,
      message: 'Review berhasil dikirim',
      reviewId: id,
    });
  } catch (error) {
    console.error('Error submitting review:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengirim review' },
      { status: 500 }
    );
  }
}

// GET /api/reviews - Ambil semua review (untuk admin)
export async function GET() {
  await connection();
  try {
    const db = getDb();
    const reviews = db
      .prepare('SELECT * FROM reviews ORDER BY created_at DESC')
      .all();

    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data review' },
      { status: 500 }
    );
  }
}
