export type CartLineView = {
  id: string;
  quantity: number;
  cost?: { totalAmount?: { amount?: string; currencyCode?: string } };
  merchandise: { id: string; title: string; product: { title: string; featuredImage?: { url: string; altText?: string | null } | null } };
};
export type ShopifyCartView = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: { amount: string; currencyCode: string }; totalAmount: { amount: string; currencyCode: string } };
  lines: { nodes: CartLineView[] };
};
const CART_KEY = "visos-shopify-cart-id";
export function getStoredCartId(): string | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage.getItem(CART_KEY); } catch { return null; }
}
export function storeCartId(id: string): void {
  try { window.localStorage.setItem(CART_KEY, id); } catch { /* Storage may be disabled. */ }
}
export function clearStoredCartId(): void {
  try { window.localStorage.removeItem(CART_KEY); } catch { /* Storage may be disabled. */ }
}
export async function shopifyCartRequest<T = { cart: ShopifyCartView }>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch("/api/shopify/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Shopify cart request failed.");
  return result as T;
}
export function notifyCartUpdated(): void {
  window.dispatchEvent(new CustomEvent("visos:cart-updated"));
}
export function openCartDrawer(): void {
  window.dispatchEvent(new CustomEvent("visos:cart-open"));
}
