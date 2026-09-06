import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin } from '@/lib/supabase-admin';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const supabaseAdmin = createSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('payment_status')
      .eq('order_id', orderId)
      .single();

    if (error || !data) {
      return NextResponse.json({ success: false, status: 'not_found' });
    }

    return NextResponse.json({
      success: true,
      status: data.payment_status,
    });
  } catch (error) {
    return NextResponse.json({ success: false, status: 'error' });
  }
}
