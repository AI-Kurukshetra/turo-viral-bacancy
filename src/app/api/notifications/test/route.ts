import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendNotification } from "@/lib/notifications";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json();
  const channel = "email";

  await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", authData.user.id)
    .single();

  const destination = authData.user.email ?? "";

  if (!destination) {
    return NextResponse.json({ error: "Missing email destination." }, { status: 400 });
  }

  const delivery = await sendNotification({
    userId: authData.user.id,
    channel,
    destination,
    subject: "RideGrid test notification",
    body: "This is an email test from RideGrid.",
    template: "test"
  });

  if (delivery.status !== "sent") {
    return NextResponse.json({ error: delivery.error ?? "Notification failed." }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
