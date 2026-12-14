"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import styles from "./saas.module.css";

type StoreItem = {
  id: string;
  shopDomain: string;
  shopName: string;
  scopes: string;
  status: string;
  accessTokenExpiresAt?: string | null;
  refreshTokenExpiresAt?: string | null;
  createdAt: string;
};

export function StoresClient() {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [shop, setShop] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/stores", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Unable to load stores.");
      setStores(payload.stores || []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load stores.");
    } finally { setLoading(false); }
  }

  useEffect(() => {
    void load();
    const params = new URLSearchParams(window.location.search);
    if (params.get("connected") === "1") setNotice("Shopify store connected successfully.");
    if (params.get("error")) setError("Shopify connection failed: " + params.get("error"));
  }, []);

  function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const normalized = shop.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
    window.location.assign(`/api/shopify/oauth/start?shop=${encodeURIComponent(normalized)}`);
  }

  function reconnect(store: StoreItem) {
    window.location.assign(`/api/shopify/oauth/start?shop=${encodeURIComponent(store.shopDomain)}`);
  }

  async function disconnect(store: StoreItem) {
    if (!window.confirm(`Disconnect ${store.shopDomain} from this workspace?`)) return;
    setError("");
    const response = await fetch(`/api/stores/${encodeURIComponent(store.id)}`, { method: "DELETE" });
    const payload = await response.json();
    if (!response.ok) setError(payload.error || "Unable to disconnect store.");
    else { setNotice(`${store.shopDomain} disconnected.`); await load(); }
  }

  return (
    <div className={styles.grid}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Connect a Shopify store</h2>
        <p className={styles.cardText}>Enter the permanent myshopify.com domain. You will be redirected to Shopify to approve the requested permissions.</p>
        <form onSubmit={connect}>
          <div className={styles.field}><label className={styles.label} htmlFor="shopDomain">Shop domain</label><input id="shopDomain" className={styles.input} value={shop} onChange={(event) => setShop(event.target.value)} placeholder="your-store.myshopify.com" required /></div>
          <button className={styles.button} disabled={busy || !shop.trim()}>{busy ? "Redirecting…" : "Connect with Shopify"}</button>
        </form>
        <p className={styles.muted} style={{ marginTop: 14 }}>OAuth requires SHOPIFY_API_KEY, SHOPIFY_API_SECRET, SHOPIFY_SCOPES, a callback URL registered in your Shopify app, and SHOPIFY_TOKEN_ENCRYPTION_KEY.</p>
      </section>
      <section className={`${styles.card} ${styles.cardWide}`}>
        <h2 className={styles.cardTitle}>Connected stores</h2><p className={styles.cardText}>Store connections are scoped to the active workspace. Access tokens are encrypted at rest and never returned to the browser.</p>
        {error ? <div className={styles.error}>{error}</div> : null}
        {notice ? <div className={styles.success}>{notice}</div> : null}
        {loading ? <p className={styles.muted}>Loading connected stores…</p> : stores.length ? <div className={styles.list}>{stores.map((store) => <div className={styles.listItem} key={store.id}><div className={styles.itemMain}><div className={styles.itemName}>{store.shopName || store.shopDomain}</div><div className={styles.itemMeta}>{store.shopDomain} · {store.scopes || "No scopes recorded"}</div></div><div style={{ display: "flex", alignItems: "center", gap: 10 }}><span className={store.status === "reauth_required" ? `${styles.badge} ${styles.badgeWarning}` : styles.badge}>{store.status === "reauth_required" ? "Reconnect required" : store.status}</span>{store.status === "reauth_required" ? <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={() => reconnect(store)}>Reconnect</button> : null}<button className={`${styles.button} ${styles.buttonDanger}`} onClick={() => disconnect(store)}>Disconnect</button></div></div>)}</div> : <p className={styles.muted}>No stores connected to this workspace yet.</p>}
      </section>
    </div>
  );
}
