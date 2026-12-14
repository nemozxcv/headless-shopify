"use client";
import { useEffect, useState, useId, type CSSProperties } from "react";
import { buildResponsiveLayoutRules } from "../../../../lib/responsive";
import type { ShopifyWidgetCollection } from "../../../../lib/shopify-widget-types";
import styles from "../../../widgets/widgets.module.css";
type Response = { collections?: ShopifyWidgetCollection[]; error?: string };
export default function CollectionGridView({ limit, columns, heading, responsive }: { limit: number; columns: number; heading: string; responsive?: { tablet?: object; mobile?: object } }) {
  const responsiveId = `vos-collection-grid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tabletRules = buildResponsiveLayoutRules(responsive?.tablet, "grid");
  const mobileRules = buildResponsiveLayoutRules(responsive?.mobile, "grid");
  const [items, setItems] = useState<ShopifyWidgetCollection[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { const controller = new AbortController(); fetch(`/api/shopify/collections?limit=${limit}`, { signal: controller.signal }).then(async (response) => { const data = await response.json() as Response; if (!response.ok) throw new Error(data.error || "Unable to load collections."); setItems(data.collections || []); }).catch((reason: unknown) => { if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message); }).finally(() => { if (!controller.signal.aborted) setLoading(false); }); return () => controller.abort(); }, [limit]);
  if (loading) return <p className={styles.widgetStatus}>Loading collections…</p>; if (error) return <p className={styles.widgetError}>{error}</p>;
  return <section className={responsiveId}>
    {(tabletRules || mobileRules) && <style>{`${tabletRules ? `@media(max-width:1024px){.${responsiveId} .${styles.collectionGrid}{${tabletRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}${mobileRules ? `@media(max-width:767px){.${responsiveId} .${styles.collectionGrid}{${mobileRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}`}</style>}
    <h2>{heading}</h2>{items.length ? <div className={styles.collectionGrid} style={{ "--columns": columns } as CSSProperties}>{items.map((item) => <a href={item.url} target="_blank" rel="noreferrer" className={styles.collectionCard} key={item.id}>{item.imageUrl ? <img src={item.imageUrl} alt={item.imageAlt || item.title} loading="lazy"/> : <div className={styles.widgetStatus}>Collection image unavailable</div>}<strong>{item.title}</strong></a>)}</div> : <p className={styles.widgetStatus}>No published collections were returned.</p>}</section>;
}
