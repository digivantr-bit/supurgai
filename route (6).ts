import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get('email')?.trim().toLowerCase();
  if (!email) return NextResponse.json({ error: 'email parametresi gerekli' }, { status: 400 });

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('user_garage_devices')
    .select('*')
    .eq('user_email', email)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ devices: data || [] });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { user_email, model_label, purchased_at, hepa_interval_days, bag_interval_days } = body;
  if (!user_email || !model_label) {
    return NextResponse.json({ error: 'user_email ve model_label zorunludur' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('user_garage_devices')
    .insert({
      user_email: String(user_email).trim().toLowerCase(),
      model_label,
      purchased_at: purchased_at || null,
      hepa_interval_days: Number(hepa_interval_days || 180),
      bag_interval_days: Number(bag_interval_days || 60)
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ device: data }, { status: 201 });
}
