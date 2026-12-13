"use client";

import Link from "next/link";

import { useEffect, useState } from "react";

type Order = { orderNumber: string; status: string; paymentStatus: string; totalKobo: number; createdAt: string; shippingCarrier: string|null; trackingCode: string|null; shippedAt: string|null; deliveredAt: string|null; items: { productName: string; quantity: number }[] };
const money = (kobo: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(kobo / 100);

export default function OrdersPage() {
  const [orders,setOrders]=useState<Order[]>([]);
  const [error,setError]=useState("Loading your orders…");
  useEffect(()=>{let active=true;const load=()=>fetch("/api/account/orders",{cache:"no-store"}).then(async r=>{const d=await r.json();if(r.status===401){window.location.replace("/account?mode=register&next=%2Faccount%2Forders");return;}if(!r.ok)throw new Error(d.error||"Could not load orders.");if(active){setOrders(d.data);setError("");}}).catch(e=>{if(active)setError(e.message);});load();const timer=window.setInterval(load,15000);const refresh=()=>load();window.addEventListener("focus",refresh);return()=>{active=false;window.clearInterval(timer);window.removeEventListener("focus",refresh);};},[]);
  return <main className="min-h-screen bg-[#f8f5f0] px-5 py-12 text-[#25211f]"><div className="mx-auto max-w-4xl"><Link href="/" className="font-serif text-3xl">zee<span className="text-[#b76e79]">city</span>.</Link><h1 className="mt-12 font-serif text-4xl">Your orders</h1>{error&&<p className="mt-6 text-sm">{error} {error.includes("Sign in")&&<Link className="underline" href="/account">Sign in</Link>}</p>}{orders.map(o=><article key={o.orderNumber} className="mt-5 border border-[#e5ded7] bg-white p-6"><div className="flex flex-wrap justify-between gap-3"><strong>{o.orderNumber}</strong><span className="text-xs uppercase tracking-widest">{o.status} · {o.paymentStatus}</span></div><p className="mt-3 text-sm text-[#77716d]">{new Date(o.createdAt).toLocaleDateString("en-NG")} · {o.items.map(i=>`${i.productName} × ${i.quantity}`).join(", ")}</p><p className="mt-4 font-serif text-xl">{money(o.totalKobo)}</p>{o.trackingCode&&<p className="mt-3 text-sm">Tracking: <strong>{o.trackingCode}</strong>{o.shippingCarrier?` · ${o.shippingCarrier}`:""}</p>}{o.shippedAt&&<p className="mt-1 text-xs text-[#77716d]">Shipped {new Date(o.shippedAt).toLocaleDateString("en-NG")}</p>}{o.deliveredAt&&<p className="mt-1 text-xs text-[#77716d]">Delivered {new Date(o.deliveredAt).toLocaleDateString("en-NG")}</p>}</article>)}</div></main>;
}
