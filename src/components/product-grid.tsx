"use client";
import Link from "next/link";
import {useCallback,useEffect,useState} from "react";
import {addCartItem} from "@/lib/cart";
type CatalogueItem={name:string;slug:string;category:string;image:string;referenceUrl?:string};
type Category={name:string;slug:string};
type StoreProduct={id:string;name:string;slug:string;categorySlug:string;categoryName?:string;priceKobo:number;stockQuantity:number;reservedQuantity:number;isPublished:boolean;images?:{url:string;alt?:string}[]};
const money=(k:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN"}).format(k/100);
const soapOrder=["alpha-3-arbutin-soap","majesty-5d-molato-soap-set","whitening-soap-combo"];
export default function ProductGrid({products,categories,categoryFilter}:{products:CatalogueItem[];categories:readonly Category[];categoryFilter?:string}){
 const [storeProducts,setStoreProducts]=useState<StoreProduct[]>([]),[loaded,setLoaded]=useState(false);
 const refresh=useCallback(async()=>{try{const response=await fetch("/api/products?limit=48",{cache:"no-store"});if(!response.ok)throw new Error();const data=await response.json();setStoreProducts(data.data||[]);}catch{setStoreProducts([]);}finally{setLoaded(true);}},[]);
 useEffect(()=>{void refresh();const interval=window.setInterval(()=>void refresh(),5000),onFocus=()=>void refresh();window.addEventListener("focus",onFocus);window.addEventListener("pageshow",onFocus);return()=>{window.clearInterval(interval);window.removeEventListener("focus",onFocus);window.removeEventListener("pageshow",onFocus);};},[refresh]);
 const bySlug=new Map(storeProducts.map(p=>[p.slug,p]));
 const extras:CatalogueItem[]=storeProducts.filter(p=>!products.some(item=>item.slug===p.slug)).map(p=>({name:p.name,slug:p.slug,category:p.categorySlug,image:p.images?.[0]?.url||""}));
 const visible=[...products,...extras].filter(item=>!categoryFilter||item.category===categoryFilter);
 if(categoryFilter==="soap")visible.sort((a,b)=>{const ai=soapOrder.indexOf(a.slug),bi=soapOrder.indexOf(b.slug);return(ai<0?999:ai)-(bi<0?999:bi);});
 return <div className="zeecity-product-grid">{visible.map(item=>{const live=bySlug.get(item.slug),hasPrice=Boolean(live&&live.priceKobo>0),available=Boolean(live?.isPublished&&hasPrice&&live!.stockQuantity>live!.reservedQuantity),image=live?.images?.[0]?.url||item.image;const whatsappUrl=`https://wa.me/2348099649282?text=${encodeURIComponent(`Hello Zeecity, please let me know the price of ${item.name}.`)}`;
 return <article className={`zeecity-product-card${item.slug==="whitening-soap-combo"?" zeecity-product-featured":""}`} key={item.slug}><Link href={`/products/${item.slug}`} className="zeecity-product-link"><div className="zeecity-product-image"><img src={image} alt={item.name}/></div><div className="zeecity-product-info"><small>{categories.find(c=>c.slug===item.category)?.name||live?.categoryName||item.category}</small><h2>{item.name}</h2><p className={hasPrice?"zeecity-product-price":"zeecity-product-price-pending"}>{hasPrice?money(live!.priceKobo):"Message us for price"}</p></div></Link>{hasPrice?<button type="button" disabled={!loaded||!available} onClick={()=>live&&addCartItem({productId:live.id,name:live.name,slug:live.slug,priceKobo:live.priceKobo,imageUrl:image})} className="zeecity-add-button">{!loaded?"Loading…":available?"Add to bag":"Unavailable"}</button>:<a className="zeecity-ask-button" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Ask price</a>}</article>;
 })}</div>;
}