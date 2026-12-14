"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "../../lib/auth-client";
import styles from "../../components/saas/saas.module.css";

function AcceptInvitationContent() {
  const params = useSearchParams();
  const router = useRouter();
  const invitationId = params.get("invitationId") || "";
  const [message, setMessage] = useState("Checking invitation…");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!invitationId) setError("Invitation link is missing its invitation ID.");
    else if (!isPending && !session) setMessage("Sign in with the email address that received this invitation to continue.");
    else if (!isPending && session) setMessage("You are signed in. Accept the invitation to join the workspace.");
  }, [invitationId, isPending, session]);

  async function accept() {
    setBusy(true);
    setError("");
    const result = await authClient.organization.acceptInvitation({ invitationId });
    if (result.error) setError(result.error.message || "Unable to accept invitation.");
    else { setMessage("Invitation accepted. Redirecting to your dashboard…"); router.push("/dashboard"); router.refresh(); }
    setBusy(false);
  }

  return <div className={styles.authWrap}><div className={styles.authCard}><Link href="/" className={styles.brand}><span className={styles.brandMark}>V</span><span>Shopify Visual OS</span></Link><h1 className={styles.authHeading}>Join a workspace</h1><p className={styles.subtitle}>{message}</p>{error ? <div className={styles.error}>{error}</div> : null}{!session ? <Link className={styles.button} href={`/sign-in?callbackURL=${encodeURIComponent(`/accept-invitation?invitationId=${invitationId}`)}`}>Sign in to continue</Link> : <button className={styles.button} onClick={accept} disabled={busy || !invitationId}>{busy ? "Accepting…" : "Accept invitation"}</button>}</div></div>;
}

export default function AcceptInvitationPage() { return <Suspense fallback={<div>Loading invitation…</div>}><AcceptInvitationContent /></Suspense>; }
