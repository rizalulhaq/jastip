import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';
import { logActivity } from '@/lib/activity';

export async function GET(req: NextRequest) {
  await connection();
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const activities = db.prepare(
      'SELECT * FROM activity_log ORDER BY created_at DESC LIMIT ?'
    ).all(limit);

    return NextResponse.json({ success: true, activities });
  } catch (error) {
    console.error('Get activity log error:', error);
    return NextResponse.json({ success: false, error: 'Gagal mengambil data aktivitas' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.action || !body.description) {
      return NextResponse.json(
        { success: false, error: 'action dan description wajib diisi' },
        { status: 400 }
      );
    }

    logActivity(body.action, body.description, body.admin_user || 'admin');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Log activity error:', error);
    return NextResponse.json({ success: false, error: 'Gagal mencatat aktivitas' }, { status: 500 });
  }
}
