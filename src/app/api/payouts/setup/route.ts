import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST() {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: existing } = await supabase
    .from("payout_methods")
    .select("id")
    .eq("user_id", authData.user.id)
    .eq("provider", "stripe")
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ success: true, message: "Payout method already set up." });
  }

  const { data, error } = await supabase
    .from("payout_methods")
    .insert({
      user_id: authData.user.id,
      provider: "stripe",
      status: "pending",
      external_id: `rg_test_${Date.now()}`,
      last4: null
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    message: "Stripe setup started (test mode).",
    id: data.id
  });
}
