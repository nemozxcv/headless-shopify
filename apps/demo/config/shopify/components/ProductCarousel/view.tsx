"use client";
import { useEffect, useMemo, useState, useId, type CSSProperties } from "react";
import { buildResponsiveLayoutRules } from "../../../../lib/responsive";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ShopifyWidgetProduct } from "../../../../lib/shopify-widget-types";
import styles from "../../../widgets/widgets.module.css";
type ApiResponse = { products?: ShopifyWidgetProduct[]; error?: string };
export default function ProductCarouselView({ storeDomain, collectionHandle, productLimit, heading, slidesToShow, autoplay, interval, responsive }: { storeDomain: string; collectionHandle: string; productLimit: number; heading: string; slidesToShow: number; autoplay: boolean; interval: number; responsive?: { tablet?: object; mobile?: object } }) {
  const responsiveId = `vos-product-carousel-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tabletRules = buildResponsiveLayoutRules(responsive?.tablet, "grid");
  const mobileRules = buildResponsiveLayoutRules(responsive?.mobile, "grid");
  const [products, setProducts] = useState<ShopifyWidgetProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ storeDomain, limit: String(productLimit) });
    if (collectionHandle.trim()) params.set("collection", collectionHandle.trim());
    fetch(`/api/shopify/products?${params.toString()}`, { signal: controller.signal }).then(async (response) => { const result = await response.json() as ApiResponse; if (!response.ok) throw new Error(result.error || "Unable to load products."); setProducts(result.products || []); }).catch((reason: unknown) => { if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [storeDomain, collectionHandle, productLimit]);
  const maxIndex = Math.max(0, products.length - Math.max(1, slidesToShow));
  useEffect(() => { if (!autoplay || maxIndex <= 0) return; const timer = window.setInterval(() => setIndex((value) => value >= maxIndex ? 0 : value + 1), Math.max(2000, interval)); return () => window.clearInterval(timer); }, [autoplay, interval, maxIndex]);
  const visible = useMemo(() => products.slice(index, index + Math.max(1, slidesToShow)), [products, index, slidesToShow]);
  if (loading) return <p className={styles.widgetStatus}>Loading Shopify products…</p>;
  if (error) return <p className={styles.widgetError}>{error}</p>;
  return <section className={`${styles.productCarousel} ${responsiveId}`}>
    {(tabletRules || mobileRules) && <style>{`${tabletRules ? `@media(max-width:1024px){.${responsiveId} .${styles.productTrack}{${tabletRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}${mobileRules ? `@media(max-width:767px){.${responsiveId} .${styles.productTrack}{${mobileRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}`}</style>}
    <div className={styles.carouselHeader}><h2 style={{ margin: 0 }}>{heading}</h2><div className={styles.carouselControls}><button type="button" aria-label="Previous products" disabled={!index} onClick={() => setIndex((value) => Math.max(0, value - 1))}><ChevronLeft size={17}/></button><button type="button" aria-label="Next products" disabled={index >= maxIndex} onClick={() => setIndex((value) => Math.min(maxIndex, value + 1))}><ChevronRight size={17}/></button></div></div>
    {products.length ? <div className={styles.productTrack} style={{ "--slides": slidesToShow } as CSSProperties}>{visible.map((product) => <a className={`${styles.productItem} ${styles.productLink}`} key={product.id} href={product.productUrl} target="_blank" rel="noreferrer"><img className={styles.productImage} src={product.imageUrl} alt={product.imageAlt || product.title} loading="lazy"/><div className={styles.productTitle}>{product.title}</div><div className={styles.productPrice}>{product.price}{product.compareAtPrice && <del>{product.compareAtPrice}</del>}</div></a>)}</div> : <p className={styles.widgetStatus}>No products found for this source.</p>}
  </section>;
}
