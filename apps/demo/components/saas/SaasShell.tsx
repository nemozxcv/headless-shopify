import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./saas.module.css";

export function SaasShell({ children, userLabel }: { children: ReactNode; userLabel?: string }) {
  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <Link href="/dashboard" className={styles.brand}>
          <span className={styles.brandMark}>V</span>
          <span>Shopify Visual OS</span>
        </Link>
        <div className={styles.topActions}>
          {userLabel ? <span className={styles.hideMobile}>{userLabel}</span> : null}
          <Link className={styles.navLink} href="/edit">Open editor ↗</Link>
        </div>
      </header>
      <main className={styles.shell}>{children}</main>
    </div>
  );
}
