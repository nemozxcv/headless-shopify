"use client";
import { useEffect, useMemo, useState, useId, type CSSProperties } from "react";
import { buildResponsiveLayoutRules } from "../../../../lib/responsive";
import type { ShopifyWidgetProduct } from "../../../../lib/shopify-widget-types";
import styles from "../../../widgets/widgets.module.css";
type Response = { products?: ShopifyWidgetProduct[]; error?: string; pageInfo?: { hasNextPage: boolean; endCursor: string | null } };
type FilterEvent = { channel: string; query?: string; availableOnly?: boolean };
type SortEvent = { channel: string; sort: string };
export default function CollectionProductsView({ handle, channel, pageSize, columns, showPagination, heading, responsive }: { handle: string; channel: string; pageSize: number; columns: number; showPagination: boolean; heading: string; responsive?: { tablet?: object; mobile?: object } }) {
  const responsiveId = `vos-collection-products-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tabletRules = buildResponsiveLayoutRules(responsive?.tablet, "grid");
  const mobileRules = buildResponsiveLayoutRules(responsive?.mobile, "grid");
  const [products, setProducts] = useState<ShopifyWidgetProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FilterEvent>({ channel, query: "", availableOnly: false });
  const [sort, setSort] = useState("best");
  const [page, setPage] = useState(1);
  const [cursors, setCursors] = useState<string[]>([]);
  const [pageInfo, setPageInfo] = useState<{ hasNextPage: boolean; endCursor: string | null }>({ hasNextPage: false, endCursor: null });

  useEffect(() => {
    if (!handle.trim()) { setProducts([]); setPageInfo({ hasNextPage: false, endCursor: null }); setLoading(false); setError(""); return; }
    const controller = new AbortController();
    const params = new URLSearchParams({ collection: handle.trim(), limit: String(Math.max(1, Math.min(50, pageSize))), sort });
    const after = page > 1 ? cursors[page - 2] : undefined;
    if (after) params.set("after", after);
    setLoading(true); setError("");
    fetch(`/api/shopify/products?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => { const data = await response.json() as Response; if (!response.ok) throw new Error(data.error || "Unable to load collection products."); setProducts(data.products || []); setPageInfo(data.pageInfo || { hasNextPage: false, endCursor: null }); })
      .catch((reason: unknown) => { if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [handle, pageSize, sort, page, cursors]);

  useEffect(() => {
    const filterHandler = (event: Event) => { const detail = (event as CustomEvent<FilterEvent>).detail; if (detail?.channel === channel) { setFilter(detail); setPage(1); setCursors([]); } };
    const sortHandler = (event: Event) => { const detail = (event as CustomEvent<SortEvent>).detail; if (detail?.channel === channel) { setSort(detail.sort); setPage(1); setCursors([]); } };
    window.addEventListener("visos:collection-filter", filterHandler);
    window.addEventListener("visos:collection-sort", sortHandler);
    return () => { window.removeEventListener("visos:collection-filter", filterHandler); window.removeEventListener("visos:collection-sort", sortHandler); };
  }, [channel]);

  const filtered = useMemo(() => products.filter((product) => (!filter.availableOnly || product.availableForSale !== false) && (!filter.query || product.title.toLowerCase().includes(filter.query.toLowerCase()))), [products, filter]);
  if (!handle.trim()) return <p className={styles.widgetStatus}>Select a Shopify collection handle in the Content inspector.</p>;
  if (loading) return <p className={styles.widgetStatus}>Loading collection products…</p>;
  if (error) return <p className={styles.widgetError}>{error}</p>;
  const goNext = () => { if (!pageInfo.hasNextPage || !pageInfo.endCursor) return; setCursors((current) => [...current.slice(0, page - 1), pageInfo.endCursor as string]); setPage((current) => current + 1); };
  const goPrevious = () => setPage((current) => Math.max(1, current - 1));
  return <section className={responsiveId}>
    {(tabletRules || mobileRules) && <style>{`${tabletRules ? `@media(max-width:1024px){.${responsiveId} .${styles.collectionProductGrid}{${tabletRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}${mobileRules ? `@media(max-width:767px){.${responsiveId} .${styles.collectionProductGrid}{${mobileRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}`}</style>}
    <h2>{heading}</h2>
    <p className={styles.widgetStatus}>{filtered.length} products on this page</p>
    {filtered.length ? <div className={styles.collectionProductGrid} style={{ "--columns": columns } as CSSProperties}>{filtered.map((product) => <a className={styles.productLink} href={product.productUrl} target="_blank" rel="noreferrer" key={product.id}><img className={styles.productImage} src={product.imageUrl} alt={product.imageAlt || product.title} loading="lazy"/><div className={styles.productTitle}>{product.title}</div><div className={styles.productPrice}>{product.price}{product.compareAtPrice && <del>{product.compareAtPrice}</del>}</div></a>)}</div> : <p className={styles.widgetStatus}>No products match the current filters on this page.</p>}
    {showPagination && (page > 1 || pageInfo.hasNextPage) && <nav aria-label="Collection pagination" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 22 }}><button type="button" disabled={page === 1} onClick={goPrevious}>Previous</button><span aria-live="polite">Page {page}</span><button type="button" disabled={!pageInfo.hasNextPage} onClick={goNext}>Next</button></nav>}
  </section>;
}
