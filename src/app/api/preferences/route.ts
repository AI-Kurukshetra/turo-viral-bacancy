import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json();
  const { notifyEmail, notifyTrip, marketingOptIn } = payload ?? {};

  const { data, error } = await supabase
    .from("profile_settings")
    .upsert(
      {
        user_id: authData.user.id,
        notify_email: Boolean(notifyEmail),
        notify_trip: Boolean(notifyTrip),
        marketing_opt_in: Boolean(marketingOptIn)
      },
      { onConflict: "user_id" }
    )
    .select("user_id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, id: data.user_id });
}
