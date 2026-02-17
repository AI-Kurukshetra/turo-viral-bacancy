import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST() {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const last4 = String(Math.floor(1000 + Math.random() * 9000));

  const { error } = await supabase
    .from("payout_methods")
    .update({
      status: "connected",
      last4
    })
    .eq("user_id", authData.user.id)
    .eq("provider", "stripe");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
