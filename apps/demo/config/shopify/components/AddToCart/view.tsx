"use client";
import { useEffect, useState } from "react";
import { getStoredCartId, notifyCartUpdated, openCartDrawer, shopifyCartRequest, storeCartId } from "../../../../lib/shopify-cart-client";
import styles from "../../../widgets/widgets.module.css";
type ProductResponse = { product?: { variants: Array<{ id: string; availableForSale: boolean }> }; error?: string };
type CartResponse = { cart?: { id: string; checkoutUrl: string }; error?: string };
export default function AddToCartView({ variantId, productHandle, syncKey, quantity, label }: { variantId: string; productHandle: string; syncKey: string; quantity: number; label: string }) {
  const [selectedVariant, setSelectedVariant] = useState(variantId);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { setSelectedVariant(variantId); }, [variantId]);
  useEffect(() => {
    const handler = (event: Event) => { const detail = (event as CustomEvent<{ syncKey: string; variantId: string; availableForSale: boolean }>).detail; if (detail?.syncKey === syncKey) { setSelectedVariant(detail.variantId); setAvailable(detail.availableForSale); } };
    window.addEventListener("visos:variant-selected", handler); return () => window.removeEventListener("visos:variant-selected", handler);
  }, [syncKey]);
  useEffect(() => { if (!productHandle.trim() || selectedVariant) return; const controller = new AbortController(); fetch(`/api/shopify/product?handle=${encodeURIComponent(productHandle.trim())}`, { signal: controller.signal }).then(async (response) => { const result = await response.json() as ProductResponse; if (!response.ok) throw new Error(result.error || "Unable to load purchasable variant."); const first = result.product?.variants.find((item) => item.availableForSale); if (first) setSelectedVariant(first.id); }).catch((reason: unknown) => { if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message); }); return () => controller.abort(); }, [productHandle, selectedVariant]);
  const add = async () => {
    if (!selectedVariant || !available) { setError("Choose an available product variant first."); return; }
    setLoading(true); setError("");
    try {
      const cartId = getStoredCartId();
      const body = cartId ? { action: "add", cartId, merchandiseId: selectedVariant, quantity: Math.max(1, Math.min(99, quantity)) } : { action: "create", merchandiseId: selectedVariant, quantity: Math.max(1, Math.min(99, quantity)) };
      const result = await shopifyCartRequest<CartResponse>(body);
      if (!result.cart?.id) throw new Error(result.error || "Shopify did not return a cart.");
      storeCartId(result.cart.id); notifyCartUpdated(); openCartDrawer();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to add this item to cart."); }
    finally { setLoading(false); }
  };
  return <div><button className={styles.addToCartButton} type="button" disabled={loading || !selectedVariant || !available} onClick={() => void add()}>{loading ? "Adding…" : label}</button>{error && <p className={styles.widgetError} role="alert">{error}</p>}</div>;
}
