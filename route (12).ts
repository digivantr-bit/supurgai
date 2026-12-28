import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: NextRequest) {
  const secret = req.headers.get("authorization")?.replace("Bearer ", "");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const soon = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabaseAdmin
    .from("maintenance_logs")
    .select("id, user_device_id, part_type, next_due_at")
    .lte("next_due_at", soon)
    .order("next_due_at", { ascending: true })
    .limit(500);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  // Wire Resend / SES email sender here in production
  return NextResponse.json({ ok: true, dueCount: data?.length ?? 0, dueItems: data });
}
