import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

const EstimateSchema = z.object({
  category: z.enum(['robot', 'air']),
  originalPriceTry: z.number().min(2000).max(200000),
  ageMonths: z.number().int().min(1).max(60),
  condition: z.enum(['mint', 'good', 'fair']),
  hasBoxAccessories: z.boolean(),
  contactEmail: z.string().email().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const input = EstimateSchema.parse(await req.json());
    const supabase = getSupabaseAdmin();

    const { data: rule } = await supabase
      .from('buyback_rules')
      .select('*')
      .eq('category', input.category)
      .single();

    const baseRetention = Number(rule?.base_retention ?? (input.category === 'robot' ? 0.62 : 0.56));
    const decay = Number(rule?.monthly_decay ?? 0.982);
    const condMult =
      input.condition === 'mint'
        ? Number(rule?.mint_multiplier ?? 1.0)
        : input.condition === 'good'
          ? Number(rule?.good_multiplier ?? 0.86)
          : Number(rule?.fair_multiplier ?? 0.68);
    const boxMult = input.hasBoxAccessories
      ? Number(rule?.box_bonus ?? 1.07)
      : Number(rule?.no_box_penalty ?? 0.94);

    const ageFactor = Math.pow(decay, Math.max(0, input.ageMonths - 6));
    const ratio = Math.max(0.15, Math.min(0.68, baseRetention * ageFactor * condMult * boxMult));
    const mid = input.originalPriceTry * ratio;
    const estLowTry = Math.round((mid * 0.92) / 100) * 100;
    const estHighTry = Math.round((mid * 1.08) / 100) * 100;

    if (input.contactEmail) {
      await supabase.from('buyback_leads').insert({
        category: input.category,
        original_price_try: input.originalPriceTry,
        age_months: input.ageMonths,
        condition: input.condition,
        has_box_accessories: input.hasBoxAccessories,
        est_low_try: estLowTry,
        est_high_try: estHighTry,
        contact_email: input.contactEmail,
      });
    }

    return NextResponse.json({
      estLowTry,
      estHighTry,
      ratioPct: Math.round(ratio * 100),
    });
  } catch {
    return NextResponse.json({ error: 'Geçersiz buy-back verisi' }, { status: 400 });
  }
}
