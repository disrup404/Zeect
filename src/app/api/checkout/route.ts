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
    const products = await prisma.product.findMany({
      where: { id: { in: ids }, isActive: true, isPublished: true },
      select: { id: true, name: true, sku: true, priceKobo: true, stockQuantity: true },
    });
    if (products.length !== ids.length) return NextResponse.json({ error: "One or more products are unavailable." }, { status: 400 });

    const orderItems = products.map(p => {
      const quantity = quantities.get(p.id)!;
      if (p.stockQuantity < quantity) throw new Error("INSUFFICIENT_STOCK");
      return { productId: p.id, productName: p.name, productSku: p.sku, unitPriceKobo: p.priceKobo, quantity, lineTotalKobo: p.priceKobo * quantity };
    });
    const subtotalKobo = orderItems.reduce((sum, item) => sum + item.lineTotalKobo, 0);
    if (!Number.isSafeInteger(subtotalKobo) || subtotalKobo < 10000) return NextResponse.json({ error: "The minimum payment amount is ₦100." }, { status: 400 });

    const order = await prisma.order.create({
      data: {
        orderNumber: `ZC-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`,
        userId: session?.id,
        customerName, customerEmail, customerPhone,
        shippingAddress: address,
        subtotalKobo, totalKobo: subtotalKobo, currency: "NGN",
        items: { create: orderItems },
        payment: { create: { reference: randomUUID().replaceAll("-", ""), amountKobo: subtotalKobo, currency: "NGN" } },
      },
      include: { payment: true },
    });

    const origin = process.env.APP_URL || request.nextUrl.origin;
    const init = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: customerEmail,
        amount: subtotalKobo,
        currency: "NGN",
        reference: order.payment!.reference,
        callback_url: `${origin}/checkout/verify`,
        metadata: { orderId: order.id, orderNumber: order.orderNumber },
      }),
      cache: "no-store",
    });
    const result = await init.json();
    if (!init.ok || !result.status || !result.data?.authorization_url) {
      await prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
      await prisma.payment.update({ where: { id: order.id }, data: { status: "FAILED" } }).catch(() => undefined);
      return NextResponse.json({ error: "Payment could not be started. Please try again." }, { status: 502 });
    }
    await prisma.payment.update({ where: { orderId: order.id }, data: { accessCode: result.data.access_code } });
    return NextResponse.json({ authorizationUrl: result.data.authorization_url, reference: order.payment!.reference, orderNumber: order.orderNumber });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") return NextResponse.json({ error: "One or more items no longer have enough stock." }, { status: 409 });
    return NextResponse.json({ error: "Checkout could not be completed." }, { status: 500 });
  }
}
