import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "../../lib/auth";
import { SaasShell } from "../../components/saas/SaasShell";
import { DashboardClient } from "../../components/saas/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  return <SaasShell userLabel={session.user.email}><DashboardClient /></SaasShell>;
}
