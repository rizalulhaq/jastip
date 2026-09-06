import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin } from '@/lib/supabase-admin';

export async function POST(req: NextRequest) {
  try {
    const { orderId, amount, items, customerData } = await req.json();
    const supabaseAdmin = createSupabaseAdmin();

    const { error } = await supabaseAdmin.from('orders').insert({
      order_id: orderId,
      customer_name: customerData.nama,
      customer_phone: customerData.noHP,
      customer_address: customerData.alamat,
      notes: customerData.catatan,
      items,
      subtotal: amount.subtotal,
      jasa_jasprek: amount.jasa,
      ongkir: amount.ongkir,
      total: amount.total,
      status: 'pending',
      payment_status: 'pending',
      payment_method: 'qris',
      warung: items[0]?.warung || 'geprek-bu-choy',
    });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      orderId,
      qrString: `https://app.pakasir.com/pay/jasprek/${orderId}`,
      totalPayment: amount.total,
      fee: Math.round(amount.total * 0.007),
      expiredAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });
  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json(
      { success: false, error: 'Payment creation failed' },
      { status: 500 }
    );
  }
}
