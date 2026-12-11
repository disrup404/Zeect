import Link from "next/link";
import {allProducts,categories} from "@/lib/catalogue";
import ProductGrid from "@/components/product-grid";
export default function ShopPage(){return <main className="inner-page"><div className="page-intro"><span className="eyebrow">The Zeecity collection</span><h1>Beauty and care worth discovering.</h1><p>Browse our products. Items become available to purchase once Zeecity confirms their selling price and stock.</p></div><div className="category-pills">{categories.map(c=><Link href={`/category/${c.slug}`} key={c.slug}>{c.name}</Link>)}</div><ProductGrid products={allProducts} categories={categories}/></main>}
