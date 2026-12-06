import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const schema = z.object({
  customerName: z.string().trim().min(2).max(100),
  customerEmail: z.string().trim().email().max(254),
  customerPhone: z.string().trim().min(7).max(30),
  address: z.object({
    recipient: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(30),
    addressLine1: z.string().trim().min(5).max(200),
    addressLine2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().max(20).optional(),
    country: z.string().trim().min(2).max(80).default("Nigeria"),
  }),
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(20) })).min(1).max(30),
});

export async function POST(request: NextRequest) {
  if (!process.env.PAYSTACK_SECRET_KEY) return NextResponse.json({ error: "Online payment is not configured yet." }, { status: 503 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check your delivery details and cart." }, { status: 400 });

  const session = await getSession();
  const { items, address, customerName, customerEmail, customerPhone } = parsed.data;
  const quantities = new Map<string, number>();
  for (const item of items) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  const ids = [...quantities.keys()];

  try {
    const order = await prisma.$transaction(async tx => {
      const products = await tx.product.findMany({
        where: { id: { in: ids }, isActive: true, isPublished: true },
        select: { id: true, name: true, sku: true, priceKobo: true, stockQuantity: true, reservedQuantity: true },
      });
      if (products.length !== ids.length) throw new Error("PRODUCT_UNAVAILABLE");
      const orderItems = products.map(p => {
        const quantity = quantities.get(p.id)!;
        if (p.stockQuantity - p.reservedQuantity < quantity) throw new Error("INSUFFICIENT_STOCK");
        return { productId: p.id, productName: p.name, productSku: p.sku, unitPriceKobo: p.priceKobo, quantity, lineTotalKobo: p.priceKobo * quantity };
      });
      const subtotalKobo = orderItems.reduce((sum, item) => sum + item.lineTotalKobo, 0);
      const shippingFeeKobo = Number(process.env.SHIPPING_FEE_KOBO || 0);
      if (!Number.isSafeInteger(shippingFeeKobo) || shippingFeeKobo < 0) throw new Error("INVALID_SHIPPING_CONFIGURATION");
      const totalKobo = subtotalKobo + shippingFeeKobo;
      if (!Number.isSafeInteger(totalKobo) || totalKobo < 10000) throw new Error("MINIMUM_AMOUNT");
      for (const item of orderItems) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId!, stockQuantity: { gte: item.quantity }, reservedQuantity: { lte: products.find(p => p.id === item.productId)!.stockQuantity - item.quantity } },
          data: { reservedQuantity: { increment: item.quantity } },
        });
        if (updated.count !== 1) throw new Error("INSUFFICIENT_STOCK");
      }
      return tx.order.create({
        data: {
          orderNumber: `ZC-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`,
          userId: session?.id,
          customerName, customerEmail, customerPhone,
          shippingAddress: address,
          subtotalKobo, shippingFeeKobo, totalKobo, currency: "NGN",
          reservationExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
          items: { create: orderItems },
          payment: { create: { reference: randomUUID().replaceAll("-", ""), amountKobo: totalKobo, currency: "NGN" } },
        },
        include: { payment: true },
      });
    }, { isolationLevel: "Serializable" });

    const subtotalKobo = order.totalKobo;

    const origin = process.env.APP_URL || request.nextUrl.origin;
    const init = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: customerEmail,
        amount: subtotalKobo,
        currency: "NGN",
        reference: order.payment!.reference,
        channels: ["card", "bank", "bank_transfer", "ussd", "mobile_money"],
        callback_url: `${origin}/checkout/verify`,
        metadata: { orderId: order.id, orderNumber: order.orderNumber },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const result = await init.json().catch(() => null);
    if (!init.ok || !result?.status || !result.data?.authorization_url) {
      await prisma.$transaction(async tx => {
        for (const item of await tx.orderItem.findMany({ where: { orderId: order.id } })) if (item.productId) await tx.product.update({ where: { id: item.productId }, data: { reservedQuantity: { decrement: item.quantity } } });
        await tx.order.update({ where: { id: order.id }, data: { status: "CANCELLED", reservationExpiresAt: null } });
        await tx.payment.update({ where: { orderId: order.id }, data: { status: "FAILED" } });
      });
      return NextResponse.json({ error: "Payment could not be started. Please try again." }, { status: 502 });
    }
    await prisma.payment.update({ where: { orderId: order.id }, data: { accessCode: result.data.access_code } });
    return NextResponse.json({ authorizationUrl: result.data.authorization_url, reference: order.payment!.reference, orderNumber: order.orderNumber });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") return NextResponse.json({ error: "One or more items no longer have enough stock." }, { status: 409 });
    if (error instanceof Error && error.message === "PRODUCT_UNAVAILABLE") return NextResponse.json({ error: "One or more products are unavailable." }, { status: 400 });
    if (error instanceof Error && error.message === "MINIMUM_AMOUNT") return NextResponse.json({ error: "The minimum payment amount is ₦100." }, { status: 400 });
    return NextResponse.json({ error: "Checkout could not be completed." }, { status: 500 });
  }
}
