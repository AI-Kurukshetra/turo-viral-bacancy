import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type Role = "renter" | "host" | "admin";

export async function getCurrentUserProfile() {
  const supabase = createServerSupabaseClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, full_name")
    .eq("id", userData.user.id)
    .single();

  return profile ?? null;
}

export async function requireUser() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/sign-in");
  }
  return profile;
}

export async function requireAdmin() {
  const profile = await requireUser();
  if (profile.role !== "admin") {
    redirect("/sign-in?error=unauthorized");
  }
  return profile;
}
