import Link from "next/link";
import {notFound} from "next/navigation";
import {productBySlug,categories} from "@/lib/catalogue";
type Props={params:Promise<{slug:string}>};
export default async function ProductPage({params}:Props){
 const {slug}=await params;const product=productBySlug(slug);if(!product)notFound();
 const category=categories.find(c=>c.slug===product.category);
 const referenceUrl="referenceUrl" in product&&typeof product.referenceUrl==="string"?product.referenceUrl:undefined;
 return <main className="product-detail"><div className="product-detail-image"><img src={product.image} alt={product.name}/></div><section><Link className="eyebrow" href={`/category/${product.category}`}>{category?.name} ↗</Link><h1>{product.name}</h1><p className="price-pending">Price to be confirmed</p><p>{product.name}. Please refer to the original product packaging for ingredients, directions, size and cautions.</p>{referenceUrl&&<p><a className="text-link" href={referenceUrl} target="_blank" rel="noreferrer">View current Nigerian retailer listing ↗</a></p>}<div className="availability-note">This item is shown for catalogue discovery only. The retailer listing is a market reference, not Zeecity stock confirmation. Zeecity&apos;s selling price and available stock have not yet been confirmed, so checkout is not enabled.</div><Link className="button" href="/shop">Continue browsing</Link></section></main>;
}
