import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.ADMIN_API_SECRET;
  if (!secret) return false;
  const auth = req.headers.get('authorization') || '';
  return auth === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('products')
    .select('id, brand, name, slug, category, base_price_try, consumable_3yr_try, rating_score, updated_at')
    .order('category', { ascending: true })
    .order('rating_score', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: data });
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();
  const { id, base_price_try, consumable_3yr_try } = body;
  if (!id) return NextResponse.json({ error: 'id zorunludur' }, { status: 400 });

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('products')
    .update({
      ...(base_price_try !== undefined ? { base_price_try } : {}),
      ...(consumable_3yr_try !== undefined ? { consumable_3yr_try } : {}),
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabase.from('admin_audit_logs').insert({
    actor: 'admin_api',
    action: 'update_product_pricing',
    entity_type: 'products',
    entity_id: id,
    payload: { base_price_try, consumable_3yr_try }
  });

  return NextResponse.json({ product: data });
}
