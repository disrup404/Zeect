"use client";
import Link from "next/link";
import {useCallback,useEffect,useState} from "react";
import {addCartItem} from "@/lib/cart";
type CatalogueItem={name:string;slug:string;category:string;image:string;referenceUrl?:string};
type Category={name:string;slug:string};
type StoreProduct={id:string;name:string;slug:string;categorySlug:string;categoryName?:string;priceKobo:number;stockQuantity:number;reservedQuantity:number;isPublished:boolean;images?:{url:string;alt?:string}[]};
const money=(k:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN"}).format(k/100);
export default function ProductGrid({products,categories,categoryFilter}:{products:CatalogueItem[];categories:readonly Category[];categoryFilter?:string}){
 const [storeProducts,setStoreProducts]=useState<StoreProduct[]>([]),[loaded,setLoaded]=useState(false);
 const refresh=useCallback(async()=>{
  try{const response=await fetch("/api/products?limit=48",{cache:"no-store"});if(!response.ok)throw new Error("Could not load products");const data=await response.json();setStoreProducts(data.data||[]);}catch{setStoreProducts([]);}finally{setLoaded(true);}
 },[]);
 useEffect(()=>{
  void refresh();
  const interval=window.setInterval(()=>void refresh(),5000);
  const onFocus=()=>void refresh();
  window.addEventListener("focus",onFocus);
  window.addEventListener("pageshow",onFocus);
  return()=>{window.clearInterval(interval);window.removeEventListener("focus",onFocus);window.removeEventListener("pageshow",onFocus);};
 },[refresh]);
 const bySlug=new Map(storeProducts.map(p=>[p.slug,p]));
 const extras:CatalogueItem[]=storeProducts.filter(p=>!products.some(item=>item.slug===p.slug)).map(p=>({name:p.name,slug:p.slug,category:p.categorySlug,image:p.images?.[0]?.url||""}));
 const visible=[...products,...extras].filter(item=>!categoryFilter||item.category===categoryFilter);
 return <div className="product-grid catalogue-grid">{visible.map(item=>{
  const live=bySlug.get(item.slug),available=Boolean(live?.isPublished&&live.priceKobo>0&&live.stockQuantity>live.reservedQuantity),image=live?.images?.[0]?.url||item.image;
  return <article className="product-card" key={item.slug}><Link href={`/products/${item.slug}`}><div className="product-image"><img src={image} alt={item.name}/></div><div className="product-meta"><small>{categories.find(c=>c.slug===item.category)?.name||live?.categoryName||item.category}</small><h3>{item.name}</h3><p>{available?money(live!.priceKobo):"Price to be confirmed"}</p></div></Link><button type="button" disabled={!loaded||!available} onClick={()=>live&&addCartItem({productId:live.id,name:live.name,slug:live.slug,priceKobo:live.priceKobo,imageUrl:image})} className="mx-1 mb-4 w-[calc(100%-8px)] border border-[#cc246c] px-3 py-3 text-[10px] uppercase tracking-[.14em] text-[#cc246c] disabled:cursor-not-allowed disabled:border-[#e8d8df] disabled:text-[#9b8b91]">{!loaded?"Loading…":available?"Add to bag":"Add to bag · unavailable"}</button></article>;
 })}</div>;
}
