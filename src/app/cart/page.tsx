"use client";

import Link from "next/link";

import { useEffect, useState } from "react";
import { CartItem, readCart, writeCart } from "@/lib/cart";

const money=(k:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN"}).format(k/100);

export default function CartPage(){
  const [items,setItems]=useState<CartItem[]>([]);
  useEffect(()=>{setItems(readCart());const update=()=>setItems(readCart());window.addEventListener("zeecity-cart-updated",update);return()=>window.removeEventListener("zeecity-cart-updated",update);},[]);
  const subtotal=items.reduce((s,i)=>s+i.priceKobo*i.quantity,0);
  function update(id:string,quantity:number){const next=items.map(i=>i.productId===id?{...i,quantity}:i).filter(i=>i.quantity>0);setItems(next);writeCart(next);}
  return <main className="min-h-screen bg-[#f8f5f0] px-5 py-10 text-[#25211f]"><div className="mx-auto max-w-5xl"><header className="flex justify-between"><Link href="/" className="font-serif text-3xl">zee<span className="text-[#b76e79]">city</span>.</Link><Link href="/#shop" className="text-xs uppercase tracking-widest">Continue shopping ↗</Link></header><h1 className="mt-14 font-serif text-4xl">Your bag</h1>{items.length===0?<div className="mt-8 border border-[#e5ded7] bg-white p-10 text-center"><p className="text-sm text-[#77716d]">Your bag is waiting for something lovely.</p><Link href="/#shop" className="mt-6 inline-block bg-[#292321] px-6 py-4 text-xs uppercase tracking-widest text-white">Explore the collection</Link></div>:<div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]"><section className="space-y-4">{items.map(i=><article key={i.productId} className="flex gap-5 border border-[#e5ded7] bg-white p-4">{i.imageUrl?<img src={i.imageUrl} alt="" className="h-28 w-24 object-cover"/>:<div className="h-28 w-24 bg-[#eee8e2]"/>}<div className="flex flex-1 flex-col justify-between"><div><Link href={`/products/${i.slug}`} className="font-serif text-xl">{i.name}</Link><p className="mt-1 text-sm">{money(i.priceKobo)}</p></div><div className="flex items-center gap-4 text-sm"><button onClick={()=>update(i.productId,i.quantity-1)}>−</button><span>{i.quantity}</span><button onClick={()=>update(i.productId,i.quantity+1)}>+</button><button onClick={()=>update(i.productId,0)} className="ml-auto text-xs uppercase tracking-widest text-[#9c5965]">Remove</button></div></div></article>)}</section><aside className="h-fit border border-[#e5ded7] bg-white p-6"><h2 className="font-serif text-2xl">Order summary</h2><div className="mt-6 flex justify-between text-sm"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p className="mt-3 text-xs leading-5 text-[#77716d]">Delivery fees are confirmed during checkout.</p><Link href="/checkout" className="mt-7 block bg-[#292321] px-5 py-4 text-center text-xs uppercase tracking-widest text-white">Continue to checkout</Link></aside></div>}</div></main>;
}
