import Link from "next/link";
import {notFound} from "next/navigation";
import {categoryBySlug,productsFor,categories} from "@/lib/catalogue";
import ProductGrid from "@/components/product-grid";
type Props={params:Promise<{slug:string}>};
export default async function CategoryPage({params}:Props){
 const {slug}=await params,category=categoryBySlug(slug);
 if(!category)notFound();
 const items=productsFor(slug);
 return <main className="inner-page collection-page"><div className="collection-intro"><Link href="/categories" className="collection-back-link">← All categories</Link><span className="collection-eyebrow">The Zeecity edit</span><h1>{category.name}</h1><p>{category.description}</p><small>{items.length} products in this collection</small></div><ProductGrid products={items} categories={categories} categoryFilter={slug}/></main>;
}