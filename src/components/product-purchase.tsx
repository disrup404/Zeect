"use client";
import {useCallback,useEffect,useState} from "react";
import {addCartItem} from "@/lib/cart";
type StoreProduct={id:string;name:string;slug:string;priceKobo:number;stockQuantity:number;reservedQuantity:number;isPublished:boolean;images?:{url:string;alt?:string}[]};
const money=(k:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN"}).format(k/100);
export default function ProductPurchase({slug}:{slug:string}){
 const [product,setProduct]=useState<StoreProduct|null>(null),[loaded,setLoaded]=useState(false),[added,setAdded]=useState(false);
 const refresh=useCallback(async()=>{
  try{const response=await fetch("/api/products?limit=48",{cache:"no-store"});if(!response.ok)throw new Error();const data=await response.json();setProduct((data.data||[]).find((p:StoreProduct)=>p.slug===slug)||null);}catch{setProduct(null);}finally{setLoaded(true);}
 },[slug]);
 useEffect(()=>{
  void refresh();
  const interval=window.setInterval(()=>void refresh(),5000);
  const onFocus=()=>void refresh();
  window.addEventListener("focus",onFocus);window.addEventListener("pageshow",onFocus);
  return()=>{window.clearInterval(interval);window.removeEventListener("focus",onFocus);window.removeEventListener("pageshow",onFocus);};
 },[refresh]);
 const available=Boolean(product?.isPublished&&product.priceKobo>0&&product.stockQuantity>product.reservedQuantity);
 return <div className="mt-6"><p className="price-pending">{available?money(product!.priceKobo):"Price to be confirmed"}</p><button disabled={!loaded||!available} onClick={()=>{if(!product)return;addCartItem({productId:product.id,name:product.name,slug:product.slug,priceKobo:product.priceKobo,imageUrl:product.images?.[0]?.url||null});setAdded(true);}} className="mt-5 bg-[#cc246c] px-7 py-4 text-xs uppercase tracking-[.16em] text-white disabled:cursor-not-allowed disabled:bg-[#bdaeb4]">{!loaded?"Checking availability":available?(added?"Added to bag ✓":"Add to bag"):"Add to bag · unavailable"}</button>{!available&&<p className="mt-3 text-xs text-[#7a0a3f]">This product will be available to add once Zeecity confirms its selling price and stock.</p>}</div>;
}
