import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const [products, orders, customers, revenue, recentOrders, lowStock] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.aggregate({ where: { paymentStatus: "SUCCESS" }, _sum: { totalKobo: true } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, orderNumber: true, customerName: true, totalKobo: true, status: true, paymentStatus: true, createdAt: true } }),
    prisma.product.findMany({ where: { isPublished: true, stockQuantity: { lte: 5 } }, take: 10, select: { id: true, name: true, sku: true, stockQuantity: true } }),
  ]);
  return NextResponse.json({ metrics: { products, orders, customers, revenueKobo: revenue._sum.totalKobo ?? 0 }, recentOrders, lowStock });
}
