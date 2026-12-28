import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization') || '';
  const expected = process.env.PARTNER_READ_TOKEN;
  if (!expected || token !== `Bearer ${expected}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const partner = req.nextUrl.searchParams.get('partner') || 'mova';
  const days = Math.min(90, Math.max(7, Number(req.nextUrl.searchParams.get('days') || 30)));
  const since = new Date(Date.now() - days * 86400 * 1000).toISOString().slice(0, 10);

  const supabase = getSupabaseAdmin();
  const { data: campaigns, error } = await supabase
    .from('sponsor_campaigns')
    .select('id, title, placement_key, status, disclosure_label')
    .eq('partner_slug', partner);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const ids = (campaigns || []).map((c) => c.id);
  const { data: metrics } = ids.length
    ? await supabase
        .from('sponsor_daily_metrics')
        .select('campaign_id, metric_date, impressions, outbound_clicks, compare_selections')
        .in('campaign_id', ids)
        .gte('metric_date', since)
        .order('metric_date', { ascending: true })
    : { data: [] };

  return NextResponse.json({
    partner,
    range_days: days,
    independence_locked: true,
    campaigns: campaigns || [],
    daily_metrics: metrics || []
  });
}
