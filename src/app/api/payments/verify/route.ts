import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { fulfillVerifiedPayment } from "@/lib/fulfill-payment";

const schema = z.object({ reference: z.string().min(8).max(100) });

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment reference." }, { status: 400 });
  if (!process.env.PAYSTACK_SECRET_KEY) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
  try {
    const data = await verifyPaystackTransaction(parsed.data.reference);
    if (data.reference !== parsed.data.reference) return NextResponse.json({ error: "Payment reference mismatch." }, { status: 400 });
    const order = await fulfillVerifiedPayment(data);
    return NextResponse.json({ success: true, orderNumber: order.orderNumber, status: order.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "PAYMENT_REFERENCE_NOT_FOUND" ? 404 : message === "INSUFFICIENT_STOCK_AT_PAYMENT" ? 409 : 400;
    return NextResponse.json({ error: "Payment could not be confirmed. Contact support with your payment reference." }, { status });
  }
}
