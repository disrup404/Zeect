"use client";

import {useEffect,useState} from "react";
import {addCartItem} from "@/lib/cart";

type StoreProduct={id:string;name:string;slug:string;priceKobo:number;stockQuantity:number;reservedQuantity:number;isPublished:boolean;images?:{url:string;alt?:string}[]};
const money=(k:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN"}).format(k/100);
export default function ProductPurchase({slug}:{slug:string}){
 const [product,setProduct]=useState<StoreProduct|null>(null),[loaded,setLoaded]=useState(false),[added,setAdded]=useState(false);
 useEffect(()=>{fetch("/api/products?limit=48").then(r=>r.ok?r.json():Promise.reject()).then(d=>setProduct((d.data||[]).find((p:StoreProduct)=>p.slug===slug)||null)).catch(()=>setProduct(null)).finally(()=>setLoaded(true));},[slug]);
 const available=Boolean(product?.isPublished&&product.priceKobo>0&&product.stockQuantity>product.reservedQuantity);
 return <div className="mt-6"><p className="price-pending">{available?money(product!.priceKobo):"Price to be confirmed"}</p><button disabled={!loaded||!available} onClick={()=>{if(!product)return;addCartItem({productId:product.id,name:product.name,slug:product.slug,priceKobo:product.priceKobo,imageUrl:product.images?.[0]?.url||null});setAdded(true);}} className="mt-5 bg-[#cc246c] px-7 py-4 text-xs uppercase tracking-[.16em] text-white disabled:cursor-not-allowed disabled:bg-[#bdaeb4]">{!loaded?"Checking availability":available?(added?"Added to bag ✓":"Add to bag"):"Add to bag · unavailable"}</button>{!available&&<p className="mt-3 text-xs text-[#7a0a3f]">This product will be available to add once Zeecity confirms its selling price and stock.</p>}</div>;
}
