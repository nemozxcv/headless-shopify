import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { SaasShell } from "../../../components/saas/SaasShell";
import { StoresClient } from "../../../components/saas/StoresClient";
import styles from "../../../components/saas/saas.module.css";

export const dynamic = "force-dynamic";

export default async function StoresPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  return <SaasShell userLabel={session.user.email}><div className={styles.pageHeading}><div><div className={styles.eyebrow}>Workspace settings</div><h1 className={styles.title}>Shopify stores</h1><p className={styles.subtitle}>Connect Shopify stores to the active workspace and manage their installation credentials.</p></div></div><StoresClient /></SaasShell>;
}
