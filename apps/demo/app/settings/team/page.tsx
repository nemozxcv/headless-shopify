import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { SaasShell } from "../../../components/saas/SaasShell";
import { TeamClient } from "../../../components/saas/TeamClient";
import styles from "../../../components/saas/saas.module.css";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  return <SaasShell userLabel={session.user.email}><div className={styles.pageHeading}><div><div className={styles.eyebrow}>Workspace settings</div><h1 className={styles.title}>Team and access</h1><p className={styles.subtitle}>Invite collaborators and manage workspace roles.</p></div></div><TeamClient /></SaasShell>;
}
