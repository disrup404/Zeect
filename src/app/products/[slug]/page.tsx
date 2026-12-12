import Link from "next/link";
import {notFound} from "next/navigation";
import {productBySlug,categories} from "@/lib/catalogue";
import {db} from "@/lib/firebase/store";
import type {FirestoreProduct} from "@/lib/firebase/types";
import ProductPurchase from "@/components/product-purchase";
export const dynamic="force-dynamic";
type Props={params:Promise<{slug:string}>};
export default async function ProductPage({params}:Props){
 const {slug}=await params,local=productBySlug(slug);let stored:FirestoreProduct|null=null;
 try{const snap=await db().collection("products").where("slug","==",slug).where("isActive","==",true).where("isPublished","==",true).limit(1).get();if(!snap.empty)stored={id:snap.docs[0].id,...snap.docs[0].data()} as FirestoreProduct;}catch{}
 if(!local&&!stored)notFound();
 const name=String(stored?.name||local?.name),categorySlug=String(stored?.categorySlug||local?.category||""),category=categories.find(c=>c.slug===categorySlug),image=String(stored?.images?.[0]?.url||(local?local.image:""));
 const referenceUrl=local&&"referenceUrl" in local&&typeof local.referenceUrl==="string"?local.referenceUrl:undefined;
 const descriptionCandidates=[stored?.shortDescription,stored?.description,local?.description].filter((value):value is string=>typeof value==="string"&&value.trim().length>25);
 const description=descriptionCandidates.find(value=>!/(please refer to the original product packaging|everyday personal-care routine|description coming soon)/i.test(value))||`${name} is part of the Zeecity personal-care collection. Check the supplied product label for its exact ingredients, directions and precautions.`;
 return <main className="zeecity-product-detail"><div className="zeecity-detail-breadcrumb"><Link href="/categories">All categories</Link><span>/</span><Link href={`/category/${categorySlug}`}>{category?.name||stored?.categoryName||"Collection"}</Link></div><div className="zeecity-detail-layout"><div className="zeecity-detail-image"><img src={image} alt={name}/></div><section className="zeecity-detail-copy"><span className="collection-eyebrow">The Zeecity edit</span><h1>{name}</h1><ProductPurchase slug={slug}/><p className="zeecity-detail-description">{description}</p>{referenceUrl&&<p><a className="collection-back-link" href={referenceUrl} target="_blank" rel="noreferrer">View current Nigerian retailer listing ↗</a></p>}<div className="zeecity-detail-note">Only products with a confirmed Zeecity selling price and available stock can be added to your bag.</div><Link className="zeecity-continue-link" href="/shop">Continue browsing</Link></section></div></main>;
}