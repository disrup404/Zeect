import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const productSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  sku: z.string().trim().min(2).max(80),
  shortDescription: z.string().max(300).optional(),
  description: z.string().max(10000).optional(),
  priceKobo: z.number().int().positive(),
  compareAtPriceKobo: z.number().int().positive().nullable().optional(),
  stockQuantity: z.number().int().min(0),
  isActive: z.boolean().default(true),
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  images: z.array(z.object({ url: z.string().url(), alt: z.string().max(200).optional() })).max(10).default([]),
});

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ orderBy: { updatedAt: "desc" }, include: { category: true, images: { orderBy: { sortOrder: "asc" } } } }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  return NextResponse.json({ products, categories });
}

export async function POST(request: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid product data.", details: parsed.error.flatten() }, { status: 400 });
  const { images, ...data } = parsed.data;
  try {
    const product = await prisma.product.create({
      data: { ...data, images: { create: images.map((image, sortOrder) => ({ ...image, sortOrder })) } },
      include: { images: true, category: true },
    });
    if (data.stockQuantity > 0) await prisma.inventoryMovement.create({ data: { productId: product.id, type: "RESTOCK", quantity: data.stockQuantity, note: "Initial stock" } });
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create product. Check SKU, slug and category." }, { status: 409 });
  }
}
