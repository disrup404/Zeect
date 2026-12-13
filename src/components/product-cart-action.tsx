"use client";

import { useCallback, useEffect, useState } from "react";
import { addCartItem, readCart, writeCart, type CartItem } from "@/lib/cart";

type Product = Omit<CartItem, "quantity">;
type SessionState = "checking" | "active" | "signed-out";

export default function ProductCartAction({
  product,
  available,
  detail = false,
}: {
  product: Product;
  available: boolean;
  detail?: boolean;
}) {
  const [quantity, setQuantity] = useState(0);
  const [sessionState, setSessionState] = useState<SessionState>("checking");

  const syncQuantity = useCallback(() => {
    setQuantity(readCart().find((item) => item.productId === product.productId)?.quantity || 0);
  }, [product.productId]);

  const requireSession = useCallback(async () => {
    try {
      const response = await fetch("/api/account/profile", { cache: "no-store" });
      if (response.ok) {
        setSessionState("active");
        return true;
      }
    } catch {
      // Treat a failed session check as signed out. Cart actions must fail closed.
    }
    setSessionState("signed-out");
    setQuantity(0);
    window.location.assign(`/account?mode=register&next=${encodeURIComponent(window.location.pathname)}`);
    return false;
  }, []);

  useEffect(() => {
    let mounted = true;

    async function check() {
      try {
        const response = await fetch("/api/account/profile", { cache: "no-store" });
        if (!mounted) return;
        if (!response.ok) {
          setSessionState("signed-out");
          setQuantity(0);
          return;
        }
        setSessionState("active");
        syncQuantity();
      } catch {
        if (mounted) {
          setSessionState("signed-out");
          setQuantity(0);
        }
      }
    }

    void check();
    const update = () => {
      if (sessionState === "active") syncQuantity();
    };
    window.addEventListener("zeecity-cart-updated", update);
    window.addEventListener("storage", update);
    return () => {
      mounted = false;
      window.removeEventListener("zeecity-cart-updated", update);
      window.removeEventListener("storage", update);
    };
  }, [syncQuantity, sessionState]);

  const change = async (next: number) => {
    if (!(await requireSession())) return;
    const cart = readCart();
    const existing = cart.find((item) => item.productId === product.productId);
    let updated: CartItem[];
    if (next <= 0) updated = cart.filter((item) => item.productId !== product.productId);
    else if (existing) updated = cart.map((item) => item.productId === product.productId ? { ...item, quantity: Math.min(20, next) } : item);
    else {
      addCartItem(product, Math.min(20, next));
      syncQuantity();
      return;
    }
    writeCart(updated);
    syncQuantity();
  };

  const add = async () => {
    if (!available || !(await requireSession())) return;
    addCartItem(product);
    syncQuantity();
  };

  if (sessionState === "checking") {
    return <button type="button" disabled className="zeecity-add-button">Checking account…</button>;
  }

  if (sessionState === "signed-out") {
    return <button type="button" onClick={() => void requireSession()} className="zeecity-add-button">Sign in to add</button>;
  }

  if (quantity > 0) {
    return (
      <div className={`zeecity-quantity-control${detail ? " zeecity-quantity-detail" : ""}`} aria-label={`Quantity of ${product.name} in bag`}>
        <button type="button" aria-label="Decrease quantity" onClick={() => void change(quantity - 1)}>−</button>
        <span aria-live="polite">{quantity}</span>
        <button type="button" aria-label="Increase quantity" disabled={!available || quantity >= 20} onClick={() => void change(quantity + 1)}>+</button>
      </div>
    );
  }

  return <button type="button" disabled={!available} onClick={() => void add()} className="zeecity-add-button">{available ? "Add to bag" : "Unavailable"}</button>;
}
