import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdmin } from '@/lib/supabase-admin';

export async function GET() {
  try {
    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from('ongkir')
      .select('*')
      .order('jarak_min', { ascending: true });

    if (error) throw error;
    return NextResponse.json({ success: true, ongkir: data });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch ongkir' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = createSupabaseAdmin();

    const { data, error } = await supabase
      .from('ongkir')
      .insert({
        nama: body.nama,
        jarak_min: body.jarak_min,
        jarak_max: body.jarak_max,
        biaya: body.biaya,
        aktif: body.aktif ?? true,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, ongkir: data });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create ongkir' }, { status: 500 });
  }
}
