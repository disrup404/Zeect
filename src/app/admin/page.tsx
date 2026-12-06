"use client";

import Link from "next/link";

import { useEffect, useState } from "react";

type Overview = {
  metrics: { products: number; orders: number; customers: number; revenueKobo: number };
  recentOrders: { id: string; orderNumber: string; customerName: string; totalKobo: number; status: string; paymentStatus: string; createdAt: string }[];
  lowStock: { id: string; name: string; sku: string; stockQuantity: number }[];
};

const money = (kobo: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(kobo / 100);

export default function AdminPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview").then(async r => {
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "Could not load dashboard");
      setData(json);
    }).catch(e => setError(e.message)).finally(() => setBusy(false));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    location.href = "/account";
  }

  return <main className="min-h-screen bg-[#f7f5f1] text-[#282321]">
    <header className="flex items-center justify-between border-b border-[#e5ded7] bg-white px-6 py-5 md:px-12">
      <Link href="/" className="font-serif text-2xl">zee<span className="text-[#b76e79]">city</span>.</Link>
      <div className="flex items-center gap-5 text-xs uppercase tracking-widest"><span>Store administration</span><button onClick={logout}>Sign out</button></div>
    </header>
    <div className="mx-auto max-w-7xl px-6 py-10 md:px-12">
      <p className="text-xs uppercase tracking-[.2em] text-[#b76e79]">Overview</p>
      <h1 className="mt-2 font-serif text-4xl">Good morning.</h1>
      <p className="mt-2 text-sm text-[#77716d]">A clear view of what&apos;s happening at Zeecity.</p>
      {busy && <p className="mt-10 text-sm">Loading your store…</p>}
      {error && <div className="mt-8 border border-[#e4c6c6] bg-white p-5 text-sm">{error} <Link className="underline" href="/account">Sign in with an administrator account.</Link></div>}
      {data && <>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[["Products", data.metrics.products],["Orders",data.metrics.orders],["Customers",data.metrics.customers],["Paid revenue",money(data.metrics.revenueKobo)]].map(([label,value])=><div key={String(label)} className="border border-[#e8e1da] bg-white p-6"><p className="text-xs uppercase tracking-widest text-[#77716d]">{label}</p><p className="mt-4 font-serif text-3xl">{value}</p></div>)}
        </div>
        <div className="mt-9 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <section className="border border-[#e8e1da] bg-white p-6"><h2 className="font-serif text-2xl">Recent orders</h2>
            <div className="mt-5 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-[10px] uppercase tracking-widest text-[#77716d]"><tr><th className="py-3">Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>{data.recentOrders.map(o=><tr key={o.id} className="border-t border-[#eee8e2]"><td className="py-4">{o.orderNumber}</td><td>{o.customerName}</td><td>{money(o.totalKobo)}</td><td>{o.status}</td></tr>)}</tbody></table>{data.recentOrders.length===0&&<p className="py-8 text-sm text-[#77716d]">No orders yet.</p>}</div>
          </section>
          <section className="border border-[#e8e1da] bg-white p-6"><h2 className="font-serif text-2xl">Stock attention</h2>{data.lowStock.length===0?<p className="mt-5 text-sm text-[#77716d]">No low-stock products.</p>:data.lowStock.map(p=><div key={p.id} className="flex justify-between gap-4 border-b border-[#eee8e2] py-4 text-sm"><span>{p.name}<small className="block text-[#77716d]">{p.sku}</small></span><strong>{p.stockQuantity} left</strong></div>)}</section>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">{[["Manage products","/admin/products"],["Manage orders","/admin/orders"],["View storefront","/"]].map(([label,href])=><Link key={href} href={href} className="border border-[#292321] px-5 py-3 text-xs uppercase tracking-widest hover:bg-[#292321] hover:text-white">{label} ↗</Link>)}</div>
      </>}
    </div>
  </main>;
}
