import { NextRequest, NextResponse, connection } from 'next/server';
import { getDb } from '@/lib/db';
import { logActivity } from '@/lib/activity';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();
  try {
    const { id } = await params;
    const db = getDb();
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);

    if (!product) {
      return NextResponse.json({ success: false }, { status: 404 });
    }
    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('Get product error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const db = getDb();

    db.prepare(`
      UPDATE products SET nama = ?, deskripsi = ?, harga = ?, kategori = ?, warung = ?, foto = ?, tersedia = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(body.nama, body.deskripsi, body.harga, body.kategori, body.warung, body.foto || null, body.tersedia ? 1 : 0, id);

    logActivity('product_edit', `Produk "${body.nama}" diperbarui`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    const product = db.prepare('SELECT nama FROM products WHERE id = ?').get(id) as any;
    db.prepare('DELETE FROM products WHERE id = ?').run(id);

    logActivity('product_delete', `Produk "${product?.nama || id}" dihapus`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
