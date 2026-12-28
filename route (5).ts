import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

// Kendi kendine öğrenen veri döngüsü (Data Flywheel):
// Gerçek kullanım sonrası geri bildirimleri kaydeder.
const FeedbackSchema = z.object({
  userId: z.string().uuid(),
  productId: z.string().uuid(),
  wouldBuyAgain: z.boolean(),
  filterMonthsLasted: z.number().int().min(1).max(36).optional(),
  issueTag: z.enum(['none', 'tangle', 'navigation', 'noise', 'odor', 'service']).default('none'),
  shortNote: z.string().max(300).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = FeedbackSchema.parse(await req.json());
    const supabase = getSupabaseAdmin();

    const { error } = await supabase.from('user_feedback_signals').insert({
      user_id: body.userId,
      product_id: body.productId,
      would_buy_again: body.wouldBuyAgain,
      filter_months_lasted: body.filterMonthsLasted ?? null,
      issue_tag: body.issueTag,
      short_note: body.shortNote ?? null,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Geçersiz geri bildirim verisi' }, { status: 400 });
  }
}
