"use client";

import Link from "next/link";

import { FormEvent, useEffect, useState } from "react";
import { CartItem, readCart } from "@/lib/cart";

const money=(k:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN"}).format(k/100);

export default function CheckoutPage(){
  const [items,setItems]=useState<CartItem[]>([]);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [sessionChecked,setSessionChecked]=useState(false);
  useEffect(()=>{let active=true;fetch("/api/account/profile",{cache:"no-store"}).then(response=>{if(!response.ok){window.location.replace("/account?mode=register&next=%2Fcheckout");return;}if(active){setItems(readCart());setSessionChecked(true);}}).catch(()=>{window.location.replace("/account?mode=register&next=%2Fcheckout");});return()=>{active=false;};},[]);
  const subtotal=items.reduce((s,i)=>s+i.priceKobo*i.quantity,0);
  const shippingFee=Number(process.env.NEXT_PUBLIC_SHIPPING_FEE_KOBO || 0);
  const estimatedTotal=subtotal+shippingFee;
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setError("");setBusy(true);
    const form=new FormData(e.currentTarget);
    const value=(key:string)=>String(form.get(key)||"").trim();
    const payload={
      customerName:value("name"),customerEmail:value("email"),customerPhone:value("phone"),
      address:{recipient:value("name"),phone:value("phone"),addressLine1:value("address1"),addressLine2:value("address2"),city:value("city"),state:value("state"),postalCode:value("postal"),country:"Nigeria"},
      items:items.map(i=>({productId:i.productId,quantity:i.quantity})),
    };
    try{
      const r=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const d=await r.json();if(!r.ok)throw new Error(d.error||"Checkout failed.");
      location.href=d.authorizationUrl;
    }catch(err){setError(err instanceof Error?err.message:"Unable to start payment.");setBusy(false);}
  }
  if(!sessionChecked)return <main className="grid min-h-screen place-items-center bg-[#f8f5f0] text-[#3B1029]"><p>Checking your account…</p></main>;
  if(items.length===0)return <main className="min-h-screen bg-[#f8f5f0] p-8 text-[#25211f]"><div className="mx-auto max-w-xl bg-white p-10"><h1 className="font-serif text-3xl">Your bag is empty</h1><Link href="/#shop" className="mt-6 inline-block underline">Return to the store</Link></div></main>;
  return <main className="min-h-screen bg-[#f8f5f0] px-5 py-10 text-[#25211f]"><div className="mx-auto max-w-5xl"><Link href="/" className="font-serif text-3xl">zee<span className="text-[#b76e79]">city</span>.</Link><h1 className="mt-12 font-serif text-4xl">Delivery & payment</h1><div className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px]"><form onSubmit={submit} className="space-y-5 border border-[#e5ded7] bg-white p-7"><h2 className="font-serif text-2xl">Where should we send it?</h2>{[["name","Full name","text"],["email","Email address","email"],["phone","Phone number","tel"],["address1","Delivery address","text"],["address2","Apartment, suite or landmark (optional)","text"],["city","City","text"],["state","State","text"],["postal","Postal code (optional)","text"]].map(([name,label,type])=><label key={name} className="block text-xs uppercase tracking-widest">{label}<input name={name} type={type} required={!["address2","postal"].includes(name)} className="mt-2 w-full border border-[#e5ded7] px-4 py-3 text-base normal-case tracking-normal outline-none focus:border-[#b76e79]"/></label>)}<p className="text-xs text-[#77716d]">Pay securely through Paystack using any enabled option, including card, bank transfer, USSD or bank. Zeecity never stores your payment details.</p>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}<button disabled={busy} className="w-full bg-[#292321] px-5 py-4 text-xs uppercase tracking-widest text-white disabled:opacity-50">{busy?"Redirecting to payment…":"Continue to secure payment"}</button></form><aside className="h-fit border border-[#e5ded7] bg-white p-6"><h2 className="font-serif text-2xl">Your order</h2>{items.map(i=><div key={i.productId} className="flex justify-between gap-3 border-b border-[#eee8e2] py-4 text-sm"><span>{i.name} × {i.quantity}</span><strong>{money(i.priceKobo*i.quantity)}</strong></div>)}<div className="mt-5 flex justify-between"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div className="mt-3 flex justify-between text-sm text-[#77716d]"><span>Delivery</span><span>{shippingFee > 0 ? money(shippingFee) : "Free"}</span></div><div className="mt-5 flex justify-between border-t border-[#eee8e2] pt-5 text-lg"><span>Total</span><strong>{money(estimatedTotal)}</strong></div><p className="mt-4 text-xs leading-5 text-[#77716d]">Final prices, stock availability and delivery fees are checked again securely before payment. Your payment is processed by Paystack.</p></aside></div></div></main>;
}
