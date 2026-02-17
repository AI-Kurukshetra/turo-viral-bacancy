import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendNotification } from "@/lib/notifications";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const payload = await request.json();
  const { id, status, notes } = payload ?? {};

  if (!id || (status !== "approved" && status !== "rejected")) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { data: updated, error } = await supabase
    .from("verifications")
    .update({
      status,
      verified: status === "approved",
      reviewed_at: new Date().toISOString(),
      reviewed_by: authData.user.id,
      review_notes: notes ?? null
    })
    .eq("id", id)
    .select("user_id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (updated?.user_id) {
    const { data: userAuth } = await supabaseAdmin.auth.admin.getUserById(updated.user_id);
    const email = userAuth.user?.email;
    if (email) {
      const noteLine = notes ? ` Note: ${notes}` : "";
      await sendNotification({
        userId: updated.user_id,
        channel: "email",
        destination: email,
        subject: "RideGrid verification update",
        body:
          status === "approved"
            ? "Your verification has been approved. You can now host vehicles on RideGrid."
            : `Your verification was rejected. Please update your details and resubmit.${noteLine}`,
        template: "verification-update"
      });
    }
  }

  return NextResponse.json({ success: true });
}
