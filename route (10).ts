import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(req: NextRequest) {
  const auth = req.headers.get("x-admin-secret");
  if (auth !== process.env.ADMIN_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { data, error } = await supabaseAdmin
    .from("insurance_leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ leads: data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.contact_email || !body.device_brand || !body.device_model || !body.consent_kvkk) {
    return NextResponse.json({ error: "Eksik alan veya KVKK onayı yok." }, { status: 400 });
  }
  const { data, error } = await supabaseAdmin
    .from("insurance_leads")
    .insert({
      contact_email: String(body.contact_email).trim().toLowerCase(),
      device_brand: String(body.device_brand).trim(),
      device_model: String(body.device_model).trim(),
      purchase_year: body.purchase_year ? Number(body.purchase_year) : null,
      coverage_type: body.coverage_type === "accidental_damage" ? "accidental_damage" : "extended_warranty",
      partner_name: body.partner_name ? String(body.partner_name) : null,
      consent_kvkk: true,
      status: "pending",
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, lead: data, note: "Poliçe teklifi lisanslı sigorta partnerinin kendi ekranında tamamlanır." });
}
