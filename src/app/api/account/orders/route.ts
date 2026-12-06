import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Sign in to view your orders." }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      orderNumber: true, status: true, paymentStatus: true, totalKobo: true, currency: true, createdAt: true, shippingCarrier: true, trackingCode: true, shippedAt: true, deliveredAt: true,
      items: { select: { productName: true, quantity: true, unitPriceKobo: true, lineTotalKobo: true } },
    },
    take: 50,
  });
  return NextResponse.json({ data: orders });
}
