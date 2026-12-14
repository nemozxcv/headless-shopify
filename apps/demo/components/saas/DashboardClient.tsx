"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";
import styles from "./saas.module.css";

type OrganizationItem = { id: string; name: string; slug: string; logo?: string | null };

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "workspace";
}

export function DashboardClient() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [organizations, setOrganizations] = useState<OrganizationItem[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadOrganizations() {
    setLoading(true);
    const result = await authClient.organization.list();
    if (result.error) setError(result.error.message || "Unable to load workspaces.");
    else setOrganizations((result.data || []) as OrganizationItem[]);
    setLoading(false);
  }

  useEffect(() => { void loadOrganizations(); }, []);

  async function createWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.organization.create({ name: name.trim(), slug: slugify(name) });
      if (result.error) throw new Error(result.error.message || "Unable to create workspace.");
      if (result.data?.id) await authClient.organization.setActive({ organizationId: result.data.id });
      setName("");
      await loadOrganizations();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create workspace.");
    } finally { setBusy(false); }
  }

  async function switchWorkspace(id: string) {
    const result = await authClient.organization.setActive({ organizationId: id });
    if (result.error) setError(result.error.message || "Unable to switch workspace.");
    else router.refresh();
  }

  async function signOut() {
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  if (isPending) return <div className={styles.card}>Loading session…</div>;

  return (
    <>
      <div className={styles.pageHeading}>
        <div><div className={styles.eyebrow}>Workspace overview</div><h1 className={styles.title}>Your workspace</h1><p className={styles.subtitle}>Welcome {session?.user?.name || "back"}. Manage teams, Shopify stores and your subscription from one place.</p></div>
        <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={signOut}>Sign out</button>
      </div>
      <div className={styles.grid}>
        <section className={`${styles.card} ${styles.cardWide}`}>
          <h2 className={styles.cardTitle}>Workspaces</h2><p className={styles.cardText}>Each workspace keeps its members, Shopify connections and billing context separate.</p>
          {error ? <div className={styles.error}>{error}</div> : null}
          {loading ? <p className={styles.muted}>Loading workspaces…</p> : organizations.length ? <div className={styles.list}>{organizations.map((organization) => <div className={styles.listItem} key={organization.id}><div className={styles.itemMain}><div className={styles.itemName}>{organization.name}</div><div className={styles.itemMeta}>/{organization.slug}</div></div><button className={`${styles.button} ${styles.buttonSecondary}`} onClick={() => switchWorkspace(organization.id)}>Open workspace</button></div>)}</div> : <p className={styles.muted}>No workspaces yet. Create your first workspace below.</p>}
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Create a workspace</h2><p className={styles.cardText}>Use a workspace for a brand, client or agency team.</p>
          <form onSubmit={createWorkspace}><div className={styles.field}><label className={styles.label} htmlFor="workspaceName">Workspace name</label><input id="workspaceName" className={styles.input} required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="Acme Studio" /></div><button className={styles.button} disabled={busy || !name.trim()}>{busy ? "Creating…" : "Create workspace"}</button></form>
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Quick access</h2><p className={styles.cardText}>Continue building your Shopify storefront.</p>
          <div className={styles.list}><Link className={styles.link} href="/edit">Open visual editor →</Link><Link className={styles.link} href="/pages">Manage pages →</Link><Link className={styles.link} href="/design-system">Global design system →</Link></div>
        </section>
        <section className={styles.cardThird}><h2 className={styles.cardTitle}>Shopify stores</h2><p className={styles.cardText}>Connect and manage Shopify installations.</p><Link className={styles.button} href="/settings/stores">Manage stores</Link></section>
        <section className={styles.cardThird}><h2 className={styles.cardTitle}>Team members</h2><p className={styles.cardText}>Invite collaborators to the active workspace.</p><Link className={styles.button} href="/settings/team">Manage team</Link></section>
        <section className={styles.cardThird}><h2 className={styles.cardTitle}>Billing</h2><p className={styles.cardText}>View plan and subscription status.</p><Link className={styles.button} href="/billing">View billing</Link></section>
      </div>
    </>
  );
}
