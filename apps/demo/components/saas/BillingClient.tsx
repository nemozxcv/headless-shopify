"use client";

import { useEffect, useState } from "react";
import styles from "./saas.module.css";

import { billingPlans } from "../../lib/billing-plans";

type BillingState = { subscription: null | { planKey: string; status: string; billingProvider: string; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean }; billingCredentialsPresent: boolean };

const plans = billingPlans;

export function BillingClient() {
  const [state, setState] = useState<BillingState | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/billing", { cache: "no-store" }).then(async (response) => {
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to load billing details.");
      setState(body);
    }).catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Unable to load billing details."));
  }, []);

  return (
    <div className={styles.grid}>
      <section className={`${styles.card} ${styles.cardWide}`}>
        <h2 className={styles.cardTitle}>Current subscription</h2>
        <p className={styles.cardText}>Subscription records are workspace-scoped. Payment collection is not activated until a payment provider and verified webhook are configured.</p>
        {error ? <div className={styles.error}>{error}</div> : null}
        {!state && !error ? <p className={styles.muted}>Loading billing details…</p> : null}
        {state ? <div className={styles.listItem}><div className={styles.itemMain}><div className={styles.itemName}>{state.subscription?.planKey || "Free"} plan</div><div className={styles.itemMeta}>Status: {state.subscription?.status || "active"} · Provider: {state.subscription?.billingProvider || "manual"}</div></div><span className={state.billingCredentialsPresent ? `${styles.badge} ${styles.badgeNeutral}` : `${styles.badge} ${styles.badgeNeutral}`}>{state.billingCredentialsPresent ? "Keys present — checkout not active" : "Billing setup required"}</span></div> : null}
      </section>
      {plans.map((plan) => <section className={styles.cardThird} key={plan.key}><div className={styles.eyebrow}>{plan.key}</div><h2 className={styles.cardTitle}>{plan.name}</h2><p className={styles.cardText}>{plan.description}</p><div className={styles.list}>{plan.features.map((feature) => <span className={styles.muted} key={feature}>✓ {feature}</span>)}</div>{plan.key === (state?.subscription?.planKey || "free") ? <span className={styles.badge} style={{ marginTop: 16 }}>Current plan</span> : <span className={`${styles.badge} ${styles.badgeNeutral}`} style={{ marginTop: 16 }}>Available when billing is enabled</span>}</section>)}
      <section className={`${styles.card} ${styles.cardWide}`}><h2 className={styles.cardTitle}>Billing activation</h2><p className={styles.cardText}>This phase establishes subscription records and plan presentation only. It does not create checkout sessions or charge customers. Stripe integration, signed webhook handling, customer portal and plan price IDs must be configured and tested in a separate billing release.</p><p className={styles.muted}>Do not treat a plan label or subscription record as proof of payment.</p></section>
    </div>
  );
}
