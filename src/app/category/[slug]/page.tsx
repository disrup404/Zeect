import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/money";

type Props = { params: Promise<{ slug: string }> };

const fallbackCategories: Record<string, { name: string; description: string }> = {
  skincare: { name: "Skincare", description: "Facial care, treatments and everyday skincare essentials." },
  "body-care": { name: "Body care", description: "Body lotions, creams, oils, washes and daily care." },
  "hair-care": { name: "Hair care", description: "Care and styling essentials for every hair ritual." },
  fragrance: { name: "Fragrance", description: "Personal scents and finishing touches." },
  makeup: { name: "Makeup", description: "Beauty essentials for your own expression." },
  "kids-baby-care": { name: "Kids & baby care", description: "Thoughtfully selected bath, hair and skincare essentials for babies and children." },
};

const categoryVisuals: Record<string, string> = {
  skincare: "/products/Panoxyl.jpg",
  "body-care": "/products/dove%20body%20cream.jpeg",
  "hair-care": "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1600&q=85",
  fragrance: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1600&q=85",
  makeup: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1600&q=85",
  "kids-baby-care": "https://images.ctfassets.net/j62l7jj24jl8/QbOEyyrwSPWDtFgibqBXx/3722bb254f061078a759e1450add98de/JNS_US_US_381372026622_120266200_794809_Baby_Mineral_Sunscreen_Lotion_SPF30_3oz_PR_00000_copy.webp?fm=jpg&q=80&w=1920",
};

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const fallback = fallbackCategories[slug];
  if (!fallback) notFound();

  let category = { ...fallback, products: [] as {
    id: string; name: string; slug: string; priceKobo: number; isPublished: boolean;
    shortDescription: string | null; images: { url: string; alt: string | null }[];
  }[] };

  try {
    const found = await prisma.category.findFirst({
      where: { slug, isActive: true },
      select: {
        name: true, description: true,
        products: {
          where: { isActive: true },
          orderBy: [{ isPublished: "desc" }, { createdAt: "desc" }],
          select: {
            id: true, name: true, slug: true, priceKobo: true, isPublished: true, shortDescription: true,
            images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true, alt: true } },
          },
        },
      },
    });
    if (found) category = { ...found, description: found.description ?? fallback.description };
  } catch {}

  return (
    <main className="min-h-screen bg-white text-[#25211f]">
      <header className="flex h-20 items-center justify-between border-b border-[#e9e2dc] px-6 md:px-16">
        <Link className="font-serif text-2xl" href="/">zee<span className="text-[#b76e79]">city</span>.</Link>
        <Link href="/cart" className="text-xs uppercase tracking-widest">Shopping bag ↗</Link>
      </header>
      <div className="px-6 py-10 md:px-16 md:py-14">
        <Link href="/categories" className="text-xs uppercase tracking-widest text-[#9c5965]">← All categories</Link>
        <div className="mt-8 grid overflow-hidden bg-[#f8f5f0] md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 md:p-14">
            <p className="text-xs uppercase tracking-[.2em] text-[#b76e79]">The Zeecity edit</p>
            <h1 className="mt-3 font-serif text-5xl">{category.name}</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#77716d]">{category.description}</p>
            <p className="mt-6 text-xs uppercase tracking-widest text-[#77716d]">{category.products.length} {category.products.length === 1 ? "product" : "products"} in this collection</p>
          </div>
          <div className="h-64 md:h-[390px]"><img src={categoryVisuals[slug]} alt={category.name} className="h-full w-full object-cover" /></div>
        </div>

        {category.products.length ? (
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {category.products.map((product) => (
              <Link href={`/products/${product.slug}`} key={product.id} className="group">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#f8f5f0]">
                  {product.images[0] && <img src={product.images[0].url} alt={product.images[0].alt || product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                  {!product.isPublished && <span className="absolute left-3 top-3 bg-white/95 px-3 py-1 text-[10px] uppercase tracking-wider">Coming soon</span>}
                </div>
                <p className="mt-4 text-[10px] uppercase tracking-widest text-[#9c5965]">{category.name}</p>
                <h2 className="mt-1 font-serif text-lg">{product.name}</h2>
                <p className="mt-2 text-sm">{product.isPublished && product.priceKobo > 0 ? formatNaira(product.priceKobo) : "Price to be confirmed"}</p>
                {product.shortDescription && <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#77716d]">{product.shortDescription}</p>}
                <span className="mt-3 inline-block text-[10px] uppercase tracking-widest underline underline-offset-4">View product</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-12 border border-[#e9e2dc] p-10"><h2 className="font-serif text-2xl">This collection is being stocked.</h2><p className="mt-3 text-sm leading-6 text-[#77716d]">We are adding verified products to this department. Browse the other collections in the meantime.</p><Link className="mt-5 inline-block text-xs uppercase tracking-widest underline" href="/categories">Explore all categories ↗</Link></div>
        )}
      </div>
    </main>
  );
}
