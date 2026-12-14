import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "../../lib/auth";
import { SaasShell } from "../../components/saas/SaasShell";
import { BillingClient } from "../../components/saas/BillingClient";
import styles from "../../components/saas/saas.module.css";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  return <SaasShell userLabel={session.user.email}><div className={styles.pageHeading}><div><div className={styles.eyebrow}>Workspace settings</div><h1 className={styles.title}>Plans and billing</h1><p className={styles.subtitle}>Review your current plan and billing integration readiness.</p></div></div><BillingClient /></SaasShell>;
}
