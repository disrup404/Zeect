"use client";

import Link from "next/link";

import { useEffect, useState } from "react";

export default function VerifyPage() {
  const [message,setMessage]=useState("Confirming your payment securely…");
  const [success,setSuccess]=useState(false);
  useEffect(()=>{
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference") || params.get("trxref");
    if(!reference){setMessage("No payment reference was supplied.");return;}
    fetch("/api/payments/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reference})})
      .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setSuccess(true);setMessage(`Payment confirmed. Your order number is ${d.orderNumber}.`);})
      .catch(e=>setMessage(e.message));
  },[]);
  return <main className="flex min-h-screen items-center justify-center bg-[#f8f5f0] px-5 text-center text-[#25211f]"><section className="max-w-lg bg-white p-10"><p className="text-xs uppercase tracking-[.2em] text-[#b76e79]">Zeecity Cosmetics</p><h1 className="mt-4 font-serif text-4xl">{success?"Thank you.":"Payment update"}</h1><p className="mt-5 text-sm leading-7 text-[#77716d]">{message}</p><Link href="/" className="mt-8 inline-block bg-[#292321] px-7 py-4 text-xs uppercase tracking-widest text-white">Return to store</Link></section></main>;
}
