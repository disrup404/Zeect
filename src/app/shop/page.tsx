import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  let products: {
    id: string; name: string; slug: string; priceKobo: number; isPublished: boolean;
    category: { name: string }; images: { url: string; alt: string | null }[];
  }[] = [];
  try {
    products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ isPublished: "desc" }, { isFeatured: "desc" }, { createdAt: "desc" }],
      select: {
        id: true, name: true, slug: true, priceKobo: true, isPublished: true,
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true, alt: true } },
      },
    });
  } catch {}

  return (
    <main className="inner-page">
      <div className="page-intro">
        <span className="eyebrow">The Zeecity collection</span>
        <h1>Beauty and care worth discovering.</h1>
        <p>Explore every product in our catalogue. Items awaiting final price or stock confirmation are clearly marked and cannot be checked out yet.</p>
      </div>
      {products.length ? (
        <div className="product-grid">
          {products.map((p) => (
            <Link className="product-card" href={`/products/${p.slug}`} key={p.id}>
              <div className="product-image">
                {p.images[0] && <img src={p.images[0].url} alt={p.images[0].alt || p.name} />}
                {!p.isPublished && <span className="absolute left-3 top-3 bg-white/95 px-3 py-1 text-[10px] uppercase tracking-wider">Coming soon</span>}
              </div>
              <div className="product-meta">
                <small>{p.category.name}</small>
                <h3>{p.name}</h3>
                <p>{p.isPublished && p.priceKobo > 0 ? formatNaira(p.priceKobo) : "Price to be confirmed"}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="catalogue-callout"><div><span className="eyebrow">Catalogue loading</span><h3>Our collection is being prepared.</h3><p>Please check back soon.</p></div><Link className="button" href="/categories">Browse categories ↗</Link></div>
      )}
    </main>
  );
}
