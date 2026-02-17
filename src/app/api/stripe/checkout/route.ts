import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const payload = await request.json();
  const {
    bookingId,
    amountCents,
    currency = "usd",
    successUrl,
    cancelUrl
  } = payload ?? {};

  if (!bookingId || !amountCents || !successUrl || !cancelUrl) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency,
          unit_amount: amountCents,
          product_data: {
            name: "RideGrid booking",
            description: `Booking ${bookingId}`
          }
        },
        quantity: 1
      }
    ],
    metadata: {
      bookingId
    },
    success_url: successUrl,
    cancel_url: cancelUrl
  });

  return NextResponse.json({ url: session.url });
}
