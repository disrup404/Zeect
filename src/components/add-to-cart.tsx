"use client";
import { useState } from "react";
import { addCartItem } from "@/lib/cart";

export function AddToCart({ product }: { product: { id:string; name:string; slug:string; priceKobo:number; imageUrl:string|null; stockQuantity:number } }) {
  const [added,setAdded]=useState(false);
  return <button disabled={product.stockQuantity<1} onClick={()=>{addCartItem({productId:product.id,name:product.name,slug:product.slug,priceKobo:product.priceKobo,imageUrl:product.imageUrl});setAdded(true);setTimeout(()=>setAdded(false),1600);}} className="mt-8 w-full bg-[#292321] px-7 py-4 text-xs uppercase tracking-[.16em] text-white disabled:opacity-40">{product.stockQuantity<1?"Out of stock":added?"Added to bag ✓":"Add to bag"}</button>;
}
