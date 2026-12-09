import Link from "next/link";
import { AddToCart } from "@/components/add-to-cart";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/money";

type Props = { params: Promise<{ slug: string }> };

async function getProduct(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
    select: {
      id: true, name: true, description: true, shortDescription: true, priceKobo: true,
      compareAtPriceKobo: true, stockQuantity: true, reservedQuantity: true, isPublished: true,
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" }, select: { url: true, alt: true } },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found | Zeecity Cosmetics" };
  return {
    title: `${product.name} | Zeecity Cosmetics`,
    description: product.shortDescription ?? product.description ?? `Shop ${product.name} at Zeecity Cosmetics.`,
    openGraph: { images: product.images[0]?.url ? [product.images[0].url] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const image = product.images[0];
  const available = product.isPublished && product.priceKobo > 0 && product.stockQuantity - product.reservedQuantity > 0;
  return (
    <main className="min-h-screen bg-[#faf8f5] text-[#25211f]">
      <header className="flex h-20 items-center justify-between border-b border-[#e9e2dc] px-6 md:px-16">
        <Link className="font-serif text-2xl" href="/">zee<span className="text-[#b76e79]">city</span>.</Link>
        <Link className="text-xs uppercase tracking-[.16em]" href="/shop">Back to shop ↗</Link>
      </header>
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-12 md:grid-cols-2 md:px-10 md:py-20">
        <div className="aspect-[4/5] overflow-hidden bg-[#eee8e2]">
          {image ? <img className="h-full w-full object-contain" src={image.url} alt={image.alt ?? product.name} /> : <div className="flex h-full items-center justify-center text-sm text-[#77716d]">Product image coming soon</div>}
        </div>
        <section className="flex flex-col justify-center">
          <p className="text-[11px] uppercase tracking-[.2em] text-[#b76e79]">{product.category.name}</p>
          <h1 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">{product.name}</h1>
          {product.shortDescription && <p className="mt-5 text-base leading-7 text-[#77716d]">{product.shortDescription}</p>}
          <p className="mt-7 text-xl">{product.isPublished && product.priceKobo > 0 ? formatNaira(product.priceKobo) : "Price to be confirmed"}</p>
          {product.compareAtPriceKobo && product.compareAtPriceKobo > product.priceKobo && <p className="mt-1 text-sm text-[#77716d] line-through">{formatNaira(product.compareAtPriceKobo)}</p>}
          <p className="mt-5 text-xs uppercase tracking-[.12em] text-[#77716d]">{available ? "In stock" : "Not available for checkout yet"}</p>
          {available ? (
            <AddToCart product={{ id: product.id, name: product.name, slug, priceKobo: product.priceKobo, imageUrl: image?.url ?? null, stockQuantity: product.stockQuantity - product.reservedQuantity }} />
          ) : (
            <p className="mt-5 border border-[#e9e2dc] bg-white p-4 text-sm leading-6 text-[#77716d]">This product is listed in the catalogue. We are confirming its selling price and stock before making it available to order.</p>
          )}
          <div className="mt-10 border-t border-[#e9e2dc] pt-7">
            <h2 className="font-serif text-2xl">Product details</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#77716d]">{product.description ?? product.shortDescription ?? "Further product information will be added after the exact variant and package details are verified."}</p>
          </div>
        </section>
      </div>
    </main>
  );
}
