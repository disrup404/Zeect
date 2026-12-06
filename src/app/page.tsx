import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/money";

export const dynamic = "force-dynamic";

const categoryImages: Record<string,string> = {
  skincare: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85",
  "body-care": "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85",
  "hair-care": "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=85",
  fragrance: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85",
  makeup: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=85",
};

export default async function Home() {
  let categories: {name:string;slug:string;imageUrl:string|null}[] = [];
  let products: {id:string;name:string;slug:string;priceKobo:number;category:{name:string};images:{url:string;alt:string|null}[]}[] = [];
  try {
    [categories, products] = await Promise.all([
      prisma.category.findMany({where:{isActive:true,products:{some:{isActive:true,isPublished:true}}},orderBy:{sortOrder:"asc"},take:5,select:{name:true,slug:true,imageUrl:true}}),
      prisma.product.findMany({where:{isActive:true,isPublished:true},orderBy:[{isFeatured:"desc"},{createdAt:"desc"}],take:8,select:{id:true,name:true,slug:true,priceKobo:true,category:{select:{name:true}},images:{orderBy:{sortOrder:"asc"},take:1,select:{url:true,alt:true}}}}),
    ]);
  } catch { /* The catalogue is intentionally empty until the production database is connected. */ }

  return <main>
    <div className="announcement">A considered approach to everyday beauty · Welcome to Zeecity Cosmetics</div>
    <header className="site-header">
      <Link className="brand" href="/">zee<span>city</span>.</Link>
      <nav className="nav"><Link href="#shop">Shop</Link><Link href="#categories">Categories</Link><Link href="/search">Search</Link><Link href="#story">Our story</Link><Link href="#contact">Contact</Link></nav>
      <div className="header-actions"><Link href="/account">Account</Link><Link href="/cart">Bag ↗</Link></div>
    </header>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow">The Zeecity edit · Beauty, made personal</div><h1>Your beauty.<br/>Your kind of<br/>glow.</h1><p>Thoughtfully selected skincare, body care and beauty essentials for the rituals that make you feel like you.</p><Link className="button light" href="#shop">Discover the collection&nbsp; ↗</Link></div>
    </section>
    <section className="section" id="categories"><div className="section-head"><div className="eyebrow">Find your ritual</div><h2>Beauty, by category</h2><p>Explore the essentials for every part of your routine.</p></div>
      {categories.length ? <div className="category-grid">{categories.map(c=><Link className="category-card" href={`/category/${c.slug}`} key={c.slug}><img src={c.imageUrl||categoryImages[c.slug]||categoryImages.skincare} alt={c.name}/><div className="category-label"><h3>{c.name}</h3><span>Explore category ↗</span></div></Link>)}</div> : <p className="empty-note">Our categories are being prepared. The collection is coming soon.</p>}
    </section>
    <section className="section" id="shop" style={{paddingTop:20}}><div className="section-head"><div className="eyebrow">A few good things</div><h2>Curated for your shelf</h2><p>Beauty essentials chosen with care.</p></div>
      {products.length ? <div className="product-grid">{products.map(p=><Link className="product-card" href={`/products/${p.slug}`} key={p.id}><div className="product-image">{p.images[0]&&<img src={p.images[0].url} alt={p.images[0].alt||p.name}/>}</div><div className="product-meta"><small>{p.category.name}</small><h3>{p.name}</h3><p>{formatNaira(p.priceKobo)}</p></div></Link>)}</div> : <div className="empty-note"><p>The first Zeecity collection is being prepared.</p><p>New arrivals will appear here as soon as the catalogue is published.</p></div>}
    </section>
    <section className="section story" id="story"><img src="https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1200&q=85" alt="Beauty products arranged thoughtfully"/><div className="story-copy"><div className="eyebrow">The Zeecity philosophy</div><h2>Good beauty is more than what you put on.</h2><p>It&apos;s the confidence in your routine, the care behind your choices and the small moments you make for yourself. Zeecity Cosmetics brings together beauty essentials chosen to make those moments count.</p><Link className="button" href="#categories">Explore Zeecity</Link></div></section>
    <section className="newsletter" id="contact"><h2>A little beauty in your inbox.</h2><p>Be first to hear about new arrivals, thoughtful edits and exclusive offers.</p><form action="#" method="get"><input type="email" placeholder="Your email address" aria-label="Your email address"/><button type="submit">COMING SOON</button></form></section>
    <footer className="footer"><div><Link className="brand" href="/">zee<span>city</span>.</Link><p>Zeecity Cosmetics<br/>Beauty, thoughtfully curated.</p></div><div className="footer-links"><Link href="#shop">Shop</Link><Link href="#story">Our story</Link><Link href="#contact">Contact</Link><Link href="/account">Account</Link><Link href="/cart">Shopping bag</Link></div><div>© {new Date().getFullYear()} Zeecity Cosmetics. All rights reserved.</div></footer>
  </main>;
}
