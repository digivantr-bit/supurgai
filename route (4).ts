import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { model_label, age_months, condition_grade, estimated_min_try, estimated_max_try, contact_email } = body;
  if (!model_label || !contact_email) {
    return NextResponse.json({ error: 'model_label ve contact_email zorunludur' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('buyback_requests')
    .insert({
      model_label,
      age_months: Number(age_months || 12),
      condition_grade: condition_grade || 'good',
      estimated_min_try: Number(estimated_min_try || 0),
      estimated_max_try: Number(estimated_max_try || 0),
      contact_email: String(contact_email).trim().toLowerCase(),
      status: 'pending'
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ request: data }, { status: 201 });
}
