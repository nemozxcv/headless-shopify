"use client";
import { useEffect, useState } from "react";
import type { ShopifyWidgetImage } from "../../../../lib/shopify-widget-types";
import styles from "../../../widgets/widgets.module.css";
type ProductResponse = { product?: { title: string; images: ShopifyWidgetImage[] }; error?: string };
export default function ProductGalleryView({ productHandle, fallbackImage }: { productHandle: string; fallbackImage: string }) {
  const [images, setImages] = useState<ShopifyWidgetImage[]>(fallbackImage ? [{ url: fallbackImage, altText: "Product image" }] : []);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => { if (!productHandle.trim()) return; const controller = new AbortController(); fetch(`/api/shopify/product?handle=${encodeURIComponent(productHandle.trim())}`, { signal: controller.signal }).then(async (response) => { const result = await response.json() as ProductResponse; if (!response.ok) throw new Error(result.error || "Unable to load product gallery."); const next = result.product?.images || []; if (next.length) { setImages(next); setActive(0); } }).catch((reason: unknown) => { if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message); }); return () => controller.abort(); }, [productHandle]);
  if (error) return <p className={styles.widgetError}>{error}</p>;
  if (!images.length) return <p className={styles.widgetStatus}>Set a Shopify product handle or fallback image.</p>;
  const current = images[Math.min(active, images.length - 1)];
  return <div className={styles.gallery}><img className={styles.galleryMain} src={current.url} alt={current.altText || "Product image"}/><div className={styles.galleryThumbs}>{images.map((image, index) => <button className={styles.galleryThumb} type="button" key={`${image.url}-${index}`} aria-pressed={active === index} onClick={() => setActive(index)}><img src={image.url} alt={image.altText || `Product image ${index + 1}`} loading="lazy"/></button>)}</div></div>;
}
