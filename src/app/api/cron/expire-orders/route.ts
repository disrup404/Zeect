import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const expired = await prisma.order.findMany({
    where: { status: "PENDING", paymentStatus: "PENDING", reservationExpiresAt: { lt: new Date() } },
    select: { id: true }, take: 100,
  });
  let released = 0;
  for (const { id } of expired) {
    try {
      await prisma.$transaction(async tx => {
        const order = await tx.order.findUnique({ where: { id }, include: { items: true, payment: true } });
        if (!order || order.status !== "PENDING" || order.paymentStatus !== "PENDING" || !order.reservationExpiresAt || order.reservationExpiresAt > new Date()) return;
        for (const item of order.items) {
          if (!item.productId) continue;
          await tx.product.updateMany({ where: { id: item.productId, reservedQuantity: { gte: item.quantity } }, data: { reservedQuantity: { decrement: item.quantity } } });
        }
        await tx.order.update({ where: { id }, data: { status: "CANCELLED", reservationExpiresAt: null } });
        if (order.payment) await tx.payment.update({ where: { id: order.payment.id }, data: { status: "FAILED" } });
      }, { isolationLevel: "Serializable" });
      released++;
    } catch { /* Another request may have completed or cancelled this order. */ }
  }
  return NextResponse.json({ expiredOrders: expired.length, released });
}
