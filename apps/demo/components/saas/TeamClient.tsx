"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { authClient } from "../../lib/auth-client";
import styles from "./saas.module.css";

type MemberItem = { id: string; name: string; email: string; role: string; createdAt: string };
type InvitationItem = { id: string; email: string; role: string | null; status: string; expiresAt: string; createdAt: string };

export function TeamClient() {
  const { data: session } = authClient.useSession();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [invitations, setInvitations] = useState<InvitationItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadTeam() {
    setLoading(true);
    try {
      const response = await fetch("/api/team", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Unable to load team.");
      setMembers(payload.members || []);
      setInvitations(payload.invitations || []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load team.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void loadTeam(); }, []);

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await authClient.organization.inviteMember({ email: email.trim(), role });
      if (result.error) throw new Error(result.error.message || "Unable to send invitation.");
      setNotice(`Invitation sent to ${email.trim()}.`);
      setEmail("");
      await loadTeam();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to send invitation.");
    } finally { setBusy(false); }
  }

  return (
    <div className={styles.grid}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Invite a teammate</h2><p className={styles.cardText}>Invite a collaborator to the active workspace. Invitations are delivered by your configured transactional email provider.</p>
        <form onSubmit={invite}>
          <div className={styles.field}><label className={styles.label} htmlFor="inviteEmail">Email address</label><input id="inviteEmail" className={styles.input} type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="teammate@example.com" /></div>
          <div className={styles.field}><label className={styles.label} htmlFor="inviteRole">Workspace role</label><select id="inviteRole" className={styles.select} value={role} onChange={(event) => setRole(event.target.value)}><option value="member">Member</option><option value="admin">Admin</option></select></div>
          {error ? <div className={styles.error}>{error}</div> : null}{notice ? <div className={styles.success}>{notice}</div> : null}
          <button className={styles.button} disabled={busy || !session}>{busy ? "Sending…" : "Send invitation"}</button>
        </form>
      </section>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Roles and access</h2><p className={styles.cardText}>Roles are enforced by the organization membership system.</p>
        <div className={styles.list}><div className={styles.listItem}><div className={styles.itemMain}><div className={styles.itemName}>Owner</div><div className={styles.itemMeta}>Full workspace control, including deletion and ownership.</div></div><span className={styles.badge}>Full access</span></div><div className={styles.listItem}><div className={styles.itemMain}><div className={styles.itemName}>Admin</div><div className={styles.itemMeta}>Manage members, invitations and workspace resources.</div></div><span className={styles.badge}>Admin</span></div><div className={styles.listItem}><div className={styles.itemMain}><div className={styles.itemName}>Member</div><div className={styles.itemMeta}>Read and work with resources according to app permissions.</div></div><span className={`${styles.badge} ${styles.badgeNeutral}`}>Member</span></div></div>
        <p className={styles.muted} style={{ marginTop: 16 }}>Set RESEND_API_KEY and EMAIL_FROM before sending invitations.</p>
      </section>
      <section className={`${styles.card} ${styles.cardWide}`}>
        <h2 className={styles.cardTitle}>Workspace members</h2><p className={styles.cardText}>Members in the active workspace.</p>
        {loading ? <p className={styles.muted}>Loading members…</p> : members.length ? <div className={styles.list}>{members.map((item) => <div className={styles.listItem} key={item.id}><div className={styles.itemMain}><div className={styles.itemName}>{item.name}</div><div className={styles.itemMeta}>{item.email}</div></div><span className={item.role === "owner" ? styles.badge : `${styles.badge} ${styles.badgeNeutral}`}>{item.role}</span></div>)}</div> : <p className={styles.muted}>No members found.</p>}
      </section>
      <section className={`${styles.card} ${styles.cardWide}`}>
        <h2 className={styles.cardTitle}>Invitations</h2><p className={styles.cardText}>Pending and historical workspace invitations.</p>
        {loading ? <p className={styles.muted}>Loading invitations…</p> : invitations.length ? <div className={styles.list}>{invitations.map((item) => <div className={styles.listItem} key={item.id}><div className={styles.itemMain}><div className={styles.itemName}>{item.email}</div><div className={styles.itemMeta}>{item.role || "member"} · Expires {new Date(item.expiresAt).toLocaleDateString()}</div></div><span className={`${styles.badge} ${item.status === "pending" ? styles.badgeNeutral : ""}`}>{item.status}</span></div>)}</div> : <p className={styles.muted}>No invitations yet.</p>}
      </section>
    </div>
  );
}
