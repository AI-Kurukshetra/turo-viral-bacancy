import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = createServerSupabaseClient();
  let payload: { eventType?: string; metadata?: Record<string, unknown> } | null = null;
  try {
    payload = await request.json();
  } catch {
    payload = null;
  }
  const { eventType, metadata } = payload ?? {};

  if (!eventType) {
    return NextResponse.json({ error: "Missing eventType" }, { status: 400 });
  }

  await supabase.from("analytics_events").insert({
    event_type: eventType,
    metadata: metadata ?? null
  });

  return NextResponse.json({ success: true });
}
