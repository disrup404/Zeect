"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { writeCart } from "@/lib/cart";

export default function VerifyPage() {
  const [message,setMessage]=useState("Confirming your payment securely…");
  const [success,setSuccess]=useState(false);
  const [orderNumber,setOrderNumber]=useState("");
  useEffect(()=>{
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference") || params.get("trxref");
    if(!reference){setMessage("No payment reference was supplied. Your bag has not been changed.");return;}
    let active=true;
    fetch("/api/payments/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reference})})
      .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Payment could not be confirmed. Your bag is still available.");if(!active)return;writeCart([]);setOrderNumber(d.orderNumber);setSuccess(true);setMessage("Your payment has been verified and your order is confirmed.");})
      .catch(e=>{if(active)setMessage(e instanceof Error?e.message:"Payment could not be confirmed. Your bag is still available.");});
    return()=>{active=false;};
  },[]);
  return <main className="flex min-h-screen items-center justify-center bg-[#f8f5f0] px-5 text-center text-[#25211f]"><section className="w-full max-w-lg bg-white p-8 sm:p-10"><p className="text-xs uppercase tracking-[.2em] text-[#b76e79]">Zeecity Cosmetics</p><h1 className="mt-4 font-serif text-4xl">{success?"Thank you.":"Payment update"}</h1><p className="mt-5 text-sm leading-7 text-[#77716d]">{message}</p>{success&&<><div className="mt-6 border border-[#e5ded7] bg-[#fdf9f7] p-4"><p className="text-xs uppercase tracking-widest text-[#77716d]">Order number</p><p className="mt-2 font-serif text-2xl">{orderNumber}</p><p className="mt-2 text-xs text-[#77716d]">Payment successful · Order processing</p></div><Link href="/account/orders" className="mt-7 inline-flex w-full justify-center bg-[#292321] px-7 py-4 text-xs uppercase tracking-widest text-white">View your orders</Link></>}{!success&&<Link href="/checkout" className="mt-8 inline-block border border-[#292321] px-7 py-4 text-xs uppercase tracking-widest">Return to checkout</Link>}<Link href="/" className="mt-5 block text-xs underline">Return to store</Link></section></main>;
}
