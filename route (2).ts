import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

const AlertSchema = z.object({
  userId: z.string().uuid(),
  productId: z.string().uuid(),
  targetPriceTry: z.number().positive().max(250000),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = AlertSchema.parse(await req.json());
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('price_alerts')
      .upsert(
        {
          user_id: parsed.userId,
          product_id: parsed.productId,
          target_price_try: parsed.targetPriceTry,
          is_active: true,
        },
        { onConflict: 'user_id,product_id' }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ alert: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Geçersiz alarm verisi' }, { status: 400 });
  }
}
