import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  status: z.enum(["PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  shippingCarrier: z.string().trim().max(80).optional(),
  trackingCode: z.string().trim().max(120).optional(),
}).refine(v => v.status || v.shippingCarrier !== undefined || v.trackingCode !== undefined);

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid order update." }, { status: 400 });
  const { id } = await params;
  try {
    const updated = await prisma.$transaction(async tx => {
      const order = await tx.order.findUniqueOrThrow({ where: { id } });
      if (parsed.data.status === "CANCELLED" && order.paymentStatus === "SUCCESS") throw new Error("PAID_ORDER_CANNOT_CANCEL");
      if (["PROCESSING", "SHIPPED", "DELIVERED"].includes(parsed.data.status || "") && order.paymentStatus !== "SUCCESS") throw new Error("ORDER_NOT_PAID");
      if (parsed.data.status === "SHIPPED" && order.status !== "PROCESSING") throw new Error("ORDER_NOT_PROCESSING");
      if (parsed.data.status === "DELIVERED" && order.status !== "SHIPPED") throw new Error("ORDER_NOT_SHIPPED");

      if (parsed.data.status === "CANCELLED" && order.paymentStatus === "PENDING") {
        for (const item of await tx.orderItem.findMany({ where: { orderId: id } })) {
          if (item.productId) await tx.product.updateMany({
            where: { id: item.productId, reservedQuantity: { gte: item.quantity } },
            data: { reservedQuantity: { decrement: item.quantity } },
          });
        }
      }
      return tx.order.update({
        where: { id },
        data: {
          ...parsed.data,
          ...(parsed.data.status ? { status: parsed.data.status } : {}),
          ...(parsed.data.status === "CANCELLED" ? { reservationExpiresAt: null } : {}),
          ...(parsed.data.status === "SHIPPED" ? { shippedAt: new Date() } : {}),
          ...(parsed.data.status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
        },
      });
    }, { isolationLevel: "Serializable" });
    return NextResponse.json({ order: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "PAID_ORDER_CANNOT_CANCEL") return NextResponse.json({ error: "Paid orders must be refunded through Paystack before cancellation." }, { status: 409 });
    if (message === "ORDER_NOT_PAID") return NextResponse.json({ error: "Only paid orders can move through fulfilment." }, { status: 409 });
    if (message === "ORDER_NOT_PROCESSING") return NextResponse.json({ error: "Move the order to processing before shipping it." }, { status: 409 });
    if (message === "ORDER_NOT_SHIPPED") return NextResponse.json({ error: "An order must be shipped before it can be delivered." }, { status: 409 });
    return NextResponse.json({ error: "Order not found or update conflict." }, { status: 404 });
  }
}
