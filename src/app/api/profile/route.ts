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
  const { fullName, phone, avatarUrl } = payload ?? {};

  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName ?? null,
      phone: phone ?? null,
      avatar_url: avatarUrl ?? null
    })
    .eq("id", authData.user.id)
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, id: data.id });
}
