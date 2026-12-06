import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ status: z.enum(["PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]) });
type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  const { id } = await params;
  try {
    const order = await prisma.order.findUniqueOrThrow({ where: { id } });
    if (parsed.data.status === "CANCELLED" && order.paymentStatus === "SUCCESS") return NextResponse.json({ error: "Paid orders must be refunded through Paystack before cancellation." }, { status: 409 });
    if (parsed.data.status === "REFUNDED" && order.paymentStatus !== "SUCCESS") return NextResponse.json({ error: "Only paid orders can be marked refunded." }, { status: 409 });
    const updated = await prisma.order.update({
      where: { id },
      data: { status: parsed.data.status, ...(parsed.data.status === "REFUNDED" ? { paymentStatus: "REFUNDED" as const } : {}) },
    });
    if (parsed.data.status === "REFUNDED") await prisma.payment.updateMany({ where: { orderId: id }, data: { status: "REFUNDED" } });
    return NextResponse.json({ order: updated });
  } catch { return NextResponse.json({ error: "Order not found." }, { status: 404 }); }
}
