import { NextRequest, NextResponse } from "next/server";
import { validPaystackSignature, verifyPaystackTransaction } from "@/lib/paystack";
import { fulfillVerifiedPayment } from "@/lib/fulfill-payment";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!validPaystackSignature(raw, request.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }
  let event: { event?: string; data?: { reference?: string } };
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid payload." }, { status: 400 }); }
  if (!event.data?.reference) return NextResponse.json({ received: true });
  if (event.event === "charge.failed") {
    try {
      await prisma.$transaction(async tx => {
        const payment = await tx.payment.findUnique({ where: { reference: event.data!.reference! }, include: { order: { include: { items: true } } } });
        if (!payment || payment.status !== "PENDING" || payment.order.status !== "PENDING") return;
        for (const item of payment.order.items) if (item.productId) await tx.product.updateMany({ where: { id: item.productId, reservedQuantity: { gte: item.quantity } }, data: { reservedQuantity: { decrement: item.quantity } } });
        await tx.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
        await tx.order.update({ where: { id: payment.orderId }, data: { status: "CANCELLED", reservationExpiresAt: null } });
      }, { isolationLevel: "Serializable" });
      return NextResponse.json({ received: true });
    } catch { return NextResponse.json({ error: "Failed payment update pending." }, { status: 500 }); }
  }
  if (event.event !== "charge.success") return NextResponse.json({ received: true });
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
