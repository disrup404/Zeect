import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ status: z.enum(["PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]) });
type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  const { id } = await params;
  try {
    const order = await prisma.order.findUniqueOrThrow({ where: { id } });
    if (parsed.data.status === "CANCELLED" && order.paymentStatus === "SUCCESS") return NextResponse.json({ error: "Paid orders must be refunded through Paystack before cancellation." }, { status: 409 });
    const updated = await prisma.$transaction(async tx => {
      if (parsed.data.status === "CANCELLED" && order.paymentStatus === "PENDING") {
        const items = await tx.orderItem.findMany({ where: { orderId: id } });
        for (const item of items) if (item.productId) await tx.product.updateMany({ where: { id: item.productId, reservedQuantity: { gte: item.quantity } }, data: { reservedQuantity: { decrement: item.quantity } } });
      }
      return tx.order.update({ where: { id }, data: { status: parsed.data.status, ...(parsed.data.status === "CANCELLED" ? { reservationExpiresAt: null } : {}) } });
    }, { isolationLevel: "Serializable" });
    return NextResponse.json({ order: updated });
  } catch { return NextResponse.json({ error: "Order not found." }, { status: 404 }); }
}
