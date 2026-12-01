import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { createGopayQris } from '@/lib/gopay';
import { validateVoucher } from '@/lib/voucher';

export async function POST(req: NextRequest) {
  try {
    const { orderId, amount, items, customerData, estimatedMinutes, voucherKode } = await req.json();
    const db = getDb();

    const subtotal = Number(amount?.subtotal) || 0;
    const jasa = Number(amount?.jasa) || 0;
    const ongkir = Number(amount?.ongkir) || 0;

    // Validasi ulang voucher di server sebelum transaksi dibuat
    let diskon = 0;
    let voucherId: string | null = null;
    let voucherKodeTersimpan: string | null = null;
    if (typeof voucherKode === 'string' && voucherKode.trim()) {
      const hasil = validateVoucher(db, voucherKode, subtotal);
      if (!hasil.success || !hasil.voucher) {
        return NextResponse.json(
          { success: false, error: hasil.message || 'Voucher tidak valid' },
          { status: 400 }
        );
      }
      diskon = hasil.diskon;
      voucherId = hasil.voucher.id;
      voucherKodeTersimpan = hasil.kode;
    }

    const total = Math.max(0, subtotal + jasa + ongkir - diskon);

    // Buat QRIS dinamis dari QRIS statis merchant via gateway GoPay (valid 5 menit)
    const qris = await createGopayQris(total);
    const payment = {
      total_payment: total,
      fee: 0, // tanpa fee tambahan ke customer, MDR ditanggung merchant
      qr_string: qris.qris_code,
      txn_id: qris.trx_id,
      expired_at: qris.expires_at,
    };

    db.prepare(`
      INSERT INTO orders (id, order_id, customer_name, customer_phone, customer_address, customer_lat, customer_lon, notes, items, subtotal, jasa_jasprek, ongkir, total, total_payment, fee, status, payment_status, payment_method, payment_number, txn_id, expired_at, warung, estimated_minutes, voucher_kode, diskon)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      orderId,
      customerData.nama,
      customerData.noHP,
      customerData.alamat,
      customerData.latitude || null,
      customerData.longitude || null,
      customerData.catatan || null,
      JSON.stringify(items),
      subtotal,
      jasa,
      ongkir,
      total,
      payment.total_payment,
      payment.fee,
      'pending',
      'pending',
      'qris',
      payment.qr_string,
      payment.txn_id,
      payment.expired_at || new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      items[0]?.warung || 'geprek-bu-choy',
      estimatedMinutes || 20,
      voucherKodeTersimpan,
      diskon
    );

    // Tambah hitungan pemakaian voucher
    if (voucherId) {
      db.prepare(
        "UPDATE vouchers SET terpakai = terpakai + 1, updated_at = datetime('now') WHERE id = ?"
      ).run(voucherId);
    }

    return NextResponse.json({
      success: true,
      orderId,
      diskon,
      qrString: payment.qr_string,
      totalPayment: payment.total_payment,
      fee: payment.fee,
      expiredAt: payment.expired_at || new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    });
  } catch (error: any) {
    console.error('Payment creation error:', error);
    const msg = /fetch|econn|network/i.test(String(error?.message || ''))
      ? 'Gateway pembayaran tidak bisa diakses. Coba lagi beberapa saat.'
      : error?.message || 'Gagal membuat pembayaran';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
