"use client";
import {useCallback,useEffect,useState} from "react";
import {addCartItem} from "@/lib/cart";
type StoreProduct={id:string;name:string;slug:string;priceKobo:number;stockQuantity:number;reservedQuantity:number;isPublished:boolean;images?:{url:string;alt?:string}[]};
const money=(k:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN"}).format(k/100);
export default function ProductPurchase({slug}:{slug:string}){
 const [product,setProduct]=useState<StoreProduct|null>(null),[loaded,setLoaded]=useState(false),[added,setAdded]=useState(false);
 const refresh=useCallback(async()=>{try{const response=await fetch("/api/products?limit=48",{cache:"no-store"});if(!response.ok)throw new Error();const data=await response.json();setProduct((data.data||[]).find((p:StoreProduct)=>p.slug===slug)||null);}catch{setProduct(null);}finally{setLoaded(true);}},[slug]);
 useEffect(()=>{void refresh();const interval=window.setInterval(()=>void refresh(),5000),onFocus=()=>void refresh();window.addEventListener("focus",onFocus);window.addEventListener("pageshow",onFocus);return()=>{window.clearInterval(interval);window.removeEventListener("focus",onFocus);window.removeEventListener("pageshow",onFocus);};},[refresh]);
 const hasPrice=Boolean(product&&product.priceKobo>0),available=Boolean(product?.isPublished&&hasPrice&&product!.stockQuantity>product!.reservedQuantity);
 const whatsappUrl=`https://wa.me/2348099649282?text=${encodeURIComponent(`Hello Zeecity, please let me know the price of ${product?.name||slug.replace(/-/g," ")}.`)}`;
 return <div className="zeecity-purchase"><p className="zeecity-detail-price">{!loaded?"Checking price…":hasPrice?money(product!.priceKobo):"Message us for price"}</p>{hasPrice?<button disabled={!loaded||!available} onClick={()=>{if(!product)return;addCartItem({productId:product.id,name:product.name,slug:product.slug,priceKobo:product.priceKobo,imageUrl:product.images?.[0]?.url||null});setAdded(true);}} className="zeecity-add-button">{!loaded?"Checking availability":available?(added?"Added to bag ✓":"Add to bag"):"Unavailable"}</button>:<a className="zeecity-ask-button" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Ask price on WhatsApp</a>}{hasPrice&&!available&&<p className="zeecity-purchase-note">This product is currently unavailable.</p>}</div>;
}