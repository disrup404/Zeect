import Link from "next/link";
import {notFound} from "next/navigation";
import {categoryBySlug,productsFor,categories} from "@/lib/catalogue";
import ProductGrid from "@/components/product-grid";
type Props={params:Promise<{slug:string}>};
export default async function CategoryPage({params}:Props){const {slug}=await params;const category=categoryBySlug(slug);if(!category)notFound();const items=productsFor(slug);return <main className="inner-page"><Link href="/categories" className="text-link">← All categories</Link><section className="collection-hero"><div><span className="eyebrow">The Zeecity edit</span><h1>{category.name}</h1><p>{category.description}</p><small>{items.length} products in this collection</small></div>{category.image&&<img src={category.image} alt={category.name}/>}</section><ProductGrid products={items} categories={categories} categoryFilter={slug}/></main>}
