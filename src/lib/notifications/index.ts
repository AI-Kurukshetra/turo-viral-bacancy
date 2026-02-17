import { supabaseAdmin } from "@/lib/supabase/admin";

type Channel = "email";

type NotificationPayload = {
  userId: string;
  channel: Channel;
  destination: string;
  subject?: string;
  body: string;
  template?: string;
};

type DeliveryResult = {
  provider: string;
  status: string;
  error: string | null;
  externalId: string | null;
};

async function sendViaResend(payload: NotificationPayload): Promise<DeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM ?? "RideGrid <no-reply@ridegrid.com>";
  if (!apiKey) {
    return { provider: "console", status: "sent", error: null, externalId: null };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: payload.destination,
      subject: payload.subject ?? "RideGrid notification",
      html: `<p>${payload.body}</p>`
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    return { provider: "resend", status: "failed", error: errorText, externalId: null };
  }

  const data = await response.json();
  return { provider: "resend", status: "sent", error: null, externalId: data?.id ?? null };
}

export async function sendNotification(payload: NotificationPayload) {
  let delivery: DeliveryResult = { provider: "console", status: "sent", error: null, externalId: null };

  if (payload.channel === "email") {
    delivery = await sendViaResend(payload);
  }

  await supabaseAdmin.from("notification_deliveries").insert({
    user_id: payload.userId,
    channel: payload.channel,
    destination: payload.destination,
    template: payload.template ?? null,
    provider: delivery.provider,
    status: delivery.status,
    error: delivery.error,
    external_id: delivery.externalId
  });

  return delivery;
}
