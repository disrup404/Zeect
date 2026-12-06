import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  categoryId: z.string().min(1).optional(),
  name: z.string().trim().min(2).max(140).optional(),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  sku: z.string().trim().min(2).max(80).optional(),
  shortDescription: z.string().max(300).nullable().optional(),
  description: z.string().max(10000).nullable().optional(),
  priceKobo: z.number().int().positive().optional(),
  compareAtPriceKobo: z.number().int().positive().nullable().optional(),
  stockQuantity: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid product data." }, { status: 400 });
  try {
    const product = await prisma.$transaction(async tx => {
      const before = await tx.product.findUniqueOrThrow({ where: { id } });
      if (parsed.data.stockQuantity !== undefined && parsed.data.stockQuantity < before.reservedQuantity) throw new Error("STOCK_BELOW_RESERVED");
      const updated = await tx.product.update({ where: { id }, data: parsed.data });
      if (parsed.data.stockQuantity !== undefined && parsed.data.stockQuantity !== before.stockQuantity) {
        await tx.inventoryMovement.create({ data: { productId: id, type: "ADJUSTMENT", quantity: parsed.data.stockQuantity - before.stockQuantity, note: "Admin stock adjustment" } });
      }
      return updated;
    }, { isolationLevel: "Serializable" });
    return NextResponse.json({ product });
  } catch (error) { if (error instanceof Error && error.message === "STOCK_BELOW_RESERVED") return NextResponse.json({ error: "Stock cannot be set below the quantity currently reserved for checkout." }, { status: 409 }); return NextResponse.json({ error: "Product not found or update conflict." }, { status: 404 }); }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    await prisma.product.update({ where: { id }, data: { isActive: false, isPublished: false } });
    return NextResponse.json({ success: true });
  } catch { return NextResponse.json({ error: "Product not found." }, { status: 404 }); }
}
