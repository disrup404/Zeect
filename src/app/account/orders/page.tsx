"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Order = {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalKobo: number;
  createdAt: string;
  shippingCarrier: string | null;
  trackingCode: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  items: { productName: string; quantity: number }[];
};

const money = (kobo: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(kobo / 100);

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("Loading your orders…");

  useEffect(() => {
    let active = true;
    const load = () => fetch("/api/account/orders", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (response.status === 401) {
          window.location.replace("/account?mode=register&next=%2Faccount%2Forders");
          return;
        }
        if (!response.ok) throw new Error(data.error || "Could not load orders.");
        if (active) {
          setOrders(data.data || []);
          setError("");
        }
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load orders.");
      });

    void load();
    const timer = window.setInterval(load, 15000);
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, []);

  return (
    <main className="min-h-[70vh] px-5 py-12 text-[#3B1029]">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#A61D5B]">Your account</p>
            <h1 className="mt-2 font-serif text-4xl">Your orders</h1>
            <p className="mt-2 text-sm text-[#76566a]">Track payments, order progress and delivery updates.</p>
          </div>
          <Link href="/account" className="text-sm font-semibold text-[#A61D5B] underline underline-offset-4">Account details</Link>
        </div>

        {error && <p role="status" className="mt-7 border border-[#f0d5e1] bg-white/80 p-5 text-sm text-[#594052]">{error}</p>}

        {!error && orders.length === 0 && (
          <section className="mt-7 border border-[#f0d5e1] bg-white/85 p-8 text-center">
            <h2 className="font-serif text-2xl">No orders yet</h2>
            <p className="mt-2 text-sm text-[#76566a]">Your completed purchases will appear here.</p>
            <Link href="/shop" className="zeecity-cart-checkout-cta mt-6 inline-flex px-6 py-3 text-xs uppercase tracking-widest">Explore the collection</Link>
          </section>
        )}

        {orders.map((order) => (
          <article key={order.orderNumber} className="mt-5 border border-[#f0d5e1] bg-white/90 p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <strong className="break-all text-sm text-[#3B1029]">{order.orderNumber}</strong>
              <span className="rounded-full bg-[#FBEFF3] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#A61D5B]">
                {order.status} · {order.paymentStatus}
              </span>
            </div>
            <p className="mt-3 text-sm text-[#76566a]">
              {new Date(order.createdAt).toLocaleDateString("en-NG")} · {order.items.map((item) => `${item.productName} × ${item.quantity}`).join(", ")}
            </p>
            <p className="mt-4 font-serif text-2xl text-[#3B1029]">{money(order.totalKobo)}</p>
            {order.trackingCode && (
              <p className="mt-3 text-sm text-[#594052]">
                Tracking: <strong>{order.trackingCode}</strong>{order.shippingCarrier ? ` · ${order.shippingCarrier}` : ""}
              </p>
            )}
            {order.shippedAt && <p className="mt-1 text-xs text-[#76566a]">Shipped {new Date(order.shippedAt).toLocaleDateString("en-NG")}</p>}
            {order.deliveredAt && <p className="mt-1 text-xs text-[#76566a]">Delivered {new Date(order.deliveredAt).toLocaleDateString("en-NG")}</p>}
          </article>
        ))}
      </div>
    </main>
  );
}
