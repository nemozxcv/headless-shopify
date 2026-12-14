"use client";
import { useEffect, useState } from "react";
import styles from "../../../widgets/widgets.module.css";
type Response = { collection?: { title: string; description: string; imageUrl: string; url: string }; error?: string };
export default function CollectionBannerView({ handle, fallbackTitle, overlayOpacity, ctaLabel }: { handle: string; fallbackTitle: string; overlayOpacity: number; ctaLabel: string }) {
  const [collection, setCollection] = useState<Response["collection"]>(undefined); const [error, setError] = useState("");
  useEffect(() => { if (!handle.trim()) return; const controller = new AbortController(); fetch(`/api/shopify/collections?handle=${encodeURIComponent(handle.trim())}`, { signal: controller.signal }).then(async (response) => { const data = await response.json() as Response; if (!response.ok) throw new Error(data.error || "Unable to load collection."); setCollection(data.collection); }).catch((reason: unknown) => { if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message); }); return () => controller.abort(); }, [handle]);
  if (error) return <p className={styles.widgetError}>{error}</p>;
  const title = collection?.title || fallbackTitle;
  const style = collection?.imageUrl ? { backgroundImage: `linear-gradient(90deg, rgba(0,0,0,${overlayOpacity}) 0%, rgba(0,0,0,${overlayOpacity * .25}) 100%),url("${collection.imageUrl.replace(/"/g, "%22")}")` } : { background: "#344054" };
  return <section className={styles.collectionBanner} style={style}><div><h2>{title}</h2>{collection?.description && <p>{collection.description}</p>}{collection?.url && <a href={collection.url} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 18, padding: "11px 16px", background: "#fff", color: "#101828", borderRadius: 8, textDecoration: "none", fontWeight: 650 }}>{ctaLabel}</a>}</div></section>;
}
