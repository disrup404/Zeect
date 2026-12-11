"use client";

import Link from "next/link";
import {useEffect,useState} from "react";
import {addCartItem} from "@/lib/cart";

type CatalogueItem={name:string;slug:string;category:string;image:string;referenceUrl?:string};
type Category={name:string;slug:string};
type StoreProduct={id:string;name:string;slug:string;priceKobo:number;stockQuantity:number;reservedQuantity:number;isPublished:boolean;images?:{url:string;alt?:string}[]};

const money=(k:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN"}).format(k/100);

export default function ProductGrid({products,categories}:{products:CatalogueItem[];categories:Category[]}){
 const [storeProducts,setStoreProducts]=useState<StoreProduct[]>([]);
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{fetch("/api/products?limit=48").then(r=>r.ok?r.json():Promise.reject()).then(d=>setStoreProducts(d.data||[])).catch(()=>setStoreProducts([])).finally(()=>setLoaded(true));},[]);
 const bySlug=new Map(storeProducts.map(p=>[p.slug,p]));
 return <div className="product-grid catalogue-grid">{products.map(item=>{
  const live=bySlug.get(item.slug),available=Boolean(live?.isPublished&&live.priceKobo>0&&live.stockQuantity>live.reservedQuantity);
  const image=live?.images?.[0]?.url||item.image;
  return <article className="product-card" key={item.slug}>
   <Link href={`/products/${item.slug}`}><div className="product-image"><img src={image} alt={item.name}/></div><div className="product-meta"><small>{categories.find(c=>c.slug===item.category)?.name||item.category}</small><h3>{item.name}</h3><p>{available?money(live!.priceKobo):"Price to be confirmed"}</p></div></Link>
   <button type="button" disabled={!loaded||!available} onClick={()=>live&&addCartItem({productId:live.id,name:live.name,slug:live.slug,priceKobo:live.priceKobo,imageUrl:image})} className="mx-1 mb-4 w-[calc(100%-8px)] border border-[#cc246c] px-3 py-3 text-[10px] uppercase tracking-[.14em] text-[#cc246c] disabled:cursor-not-allowed disabled:border-[#e8d8df] disabled:text-[#9b8b91]">{!loaded?"Loading…":available?"Add to bag": "Add to bag · unavailable"}</button>
  </article>;
 })}</div>;
}
