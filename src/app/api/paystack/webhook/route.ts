import { NextRequest, NextResponse } from "next/server";
import { validPaystackSignature, verifyPaystackTransaction } from "@/lib/paystack";
import { fulfillVerifiedPayment } from "@/lib/fulfill-payment";

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!validPaystackSignature(raw, request.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }
  let event: { event?: string; data?: { reference?: string } };
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid payload." }, { status: 400 }); }
  if (event.event !== "charge.success" || !event.data?.reference) return NextResponse.json({ received: true });
  try {
    // Always verify with Paystack's API; never trust the webhook body alone.
    const verified = await verifyPaystackTransaction(event.data.reference);
    await fulfillVerifiedPayment(verified);
    return NextResponse.json({ received: true });
  } catch {
    // A non-2xx response asks Paystack to retry delivery.
    return NextResponse.json({ error: "Payment fulfillment pending." }, { status: 500 });
  }
}
