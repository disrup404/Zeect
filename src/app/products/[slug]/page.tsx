import Link from "next/link";
import {notFound} from "next/navigation";
import {productBySlug,categories} from "@/lib/catalogue";
import {db} from "@/lib/firebase/store";
import type {FirestoreProduct} from "@/lib/firebase/types";
import ProductPurchase from "@/components/product-purchase";
export const dynamic="force-dynamic";
type Props={params:Promise<{slug:string}>};
export default async function ProductPage({params}:Props){
 const {slug}=await params,local=productBySlug(slug);
 let stored:FirestoreProduct|null=null;
 try{const snap=await db().collection("products").where("slug","==",slug).where("isActive","==",true).where("isPublished","==",true).limit(1).get();if(!snap.empty)stored={id:snap.docs[0].id,...snap.docs[0].data()} as FirestoreProduct;}catch{}
 if(!local&&!stored)notFound();
 const name=String(stored?.name||local?.name),categorySlug=String(stored?.categorySlug||local?.category||"");
 const category=categories.find(c=>c.slug===categorySlug),image=String(stored?.images?.[0]?.url||(local?local.image:""));
 const referenceUrl=local&&"referenceUrl" in local&&typeof local.referenceUrl==="string"?local.referenceUrl:undefined;
 return <main className="product-detail"><div className="product-detail-image"><img src={image} alt={name}/></div><section><Link className="eyebrow" href={`/category/${categorySlug}`}>{category?.name||stored?.categoryName||"Zeecity collection"} ↗</Link><h1>{name}</h1><ProductPurchase slug={slug}/><p className="mt-6">{String(stored?.shortDescription||name+". Please refer to the original product packaging for ingredients, directions, size and cautions.")}</p>{referenceUrl&&<p><a className="text-link" href={referenceUrl} target="_blank" rel="noreferrer">View current Nigerian retailer listing ↗</a></p>}<div className="availability-note">Only products with a confirmed Zeecity selling price and available stock can be added to your bag.</div><Link className="button" href="/shop">Continue browsing</Link></section></main>;
}
