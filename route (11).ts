import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const DEFAULT_INTERVAL_DAYS: Record<string, number> = {
  hepa_filter: 180,
  carbon_filter: 180,
  dust_bag: 60,
  main_brush: 240,
  side_brush: 120,
  mop_pad: 90,
};

export async function GET(req: NextRequest) {
  const deviceId = req.nextUrl.searchParams.get("user_device_id");
  let query = supabaseAdmin.from("maintenance_logs").select("*").order("replaced_at", { ascending: false });
  if (deviceId) query = query.eq("user_device_id", deviceId);
  const { data, error } = await query.limit(100);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ logs: data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const part = String(body.part_type || "");
  if (!body.user_device_id || !DEFAULT_INTERVAL_DAYS[part]) {
    return NextResponse.json({ error: "Geçersiz cihaz veya parça tipi." }, { status: 400 });
  }
  const days = DEFAULT_INTERVAL_DAYS[part];
  const nextDue = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabaseAdmin
    .from("maintenance_logs")
    .insert({
      user_device_id: body.user_device_id,
      part_type: part,
      next_due_at: nextDue,
      cost_try: body.cost_try ? Number(body.cost_try) : null,
      notes: body.notes ? String(body.notes) : null,
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, log: data });
}
