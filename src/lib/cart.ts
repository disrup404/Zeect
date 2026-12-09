export type CartItem = { productId: string; name: string; slug: string; priceKobo: number; imageUrl: string | null; quantity: number };
export const CART_KEY = "zeecity_cart_v1";
export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try { const value = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
export function writeCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("zeecity-cart-updated"));
}
export function addCartItem(item: Omit<CartItem,"quantity">, quantity = 1) {
  const cart = readCart();
  const existing = cart.find(p => p.productId === item.productId);
  if (existing) existing.quantity = Math.min(20, existing.quantity + quantity);
  else cart.push({ ...item, quantity: Math.min(20, quantity) });
  writeCart(cart);
}
