"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CartItem, readCart, writeCart } from "@/lib/cart";

const money = (k: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(k / 100);

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      try {
        const response = await fetch("/api/account/profile", { cache: "no-store" });
        if (!response.ok) {
          if (active) window.location.replace("/account?mode=register&next=%2Fcart");
          return;
        }

        if (!active) return;
        setItems(readCart());
        setCheckingSession(false);
      } catch {
        if (active) window.location.replace("/account?mode=register&next=%2Fcart");
      }
    }

    void verifySession();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (checkingSession) return;
    const update = () => setItems(readCart());
    window.addEventListener("zeecity-cart-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("zeecity-cart-updated", update);
      window.removeEventListener("storage", update);
    };
  }, [checkingSession]);

  const subtotal = items.reduce((sum, item) => sum + item.priceKobo * item.quantity, 0);

  async function update(id: string, quantity: number) {
    const session = await fetch("/api/account/profile", { cache: "no-store" });
    if (!session.ok) {
      window.location.replace("/account?mode=register&next=%2Fcart");
      return;
    }

    const next = items
      .map((item) => item.productId === id ? { ...item, quantity } : item)
      .filter((item) => item.quantity > 0);
    setItems(next);
    writeCart(next);
  }

  if (checkingSession) {
    return <main className="grid min-h-[65vh] place-items-center"><p className="text-sm text-[#77716d]">Checking your account…</p></main>;
  }

  return (
    <main className="min-h-screen px-5 py-10 text-[#25211f]">
      <div className="mx-auto max-w-5xl">
        <div className="flex justify-end">
          <Link href="/shop" className="text-xs uppercase tracking-widest">Continue shopping ↗</Link>
        </div>
        <h1 className="mt-10 font-serif text-4xl">Your bag</h1>
        {items.length === 0 ? (
          <div className="mt-8 border border-[#e5ded7] bg-white p-10 text-center">
            <p className="text-sm text-[#77716d]">Your bag is waiting for something lovely.</p>
            <Link href="/shop" className="zeecity-cart-checkout-cta mt-6 inline-block px-6 py-4 text-xs uppercase tracking-widest">Explore the collection</Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
            <section className="space-y-4">
              {items.map((item) => (
                <article key={item.productId} className="flex gap-5 border border-[#e5ded7] bg-white p-4">
                  {item.imageUrl ? <img src={item.imageUrl} alt="" className="h-28 w-24 object-cover" /> : <div className="h-28 w-24 bg-[#eee8e2]" />}
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <Link href={`/products/${item.slug}`} className="font-serif text-xl">{item.name}</Link>
                      <p className="mt-1 text-sm">{money(item.priceKobo)}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => void update(item.productId, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => void update(item.productId, Math.min(20, item.quantity + 1))} disabled={item.quantity >= 20}>+</button>
                      <button type="button" onClick={() => void update(item.productId, 0)} className="ml-auto text-xs uppercase tracking-widest text-[#9c5965]">Remove</button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
            <aside className="h-fit border border-[#e5ded7] bg-white p-6">
              <h2 className="font-serif text-2xl">Order summary</h2>
              <div className="mt-6 flex justify-between text-sm"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
              <p className="mt-3 text-xs leading-5 text-[#77716d]">Delivery fees are confirmed during checkout.</p>
              <Link href="/checkout" className="zeecity-cart-checkout-cta mt-7 block px-5 py-4 text-center text-xs uppercase tracking-widest">Continue to checkout</Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
