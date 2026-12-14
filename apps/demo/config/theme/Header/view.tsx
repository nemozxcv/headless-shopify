"use client";
import { useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import type { HeaderLink } from "./types";
import styles from "../../widgets/widgets.module.css";
export default function HeaderView({ logoText, logoUrl, links, showSearch, showAccount, showCart, storeDomain }: { logoText: string; logoUrl: string; links: HeaderLink[]; showSearch: boolean; showAccount: boolean; showCart: boolean; storeDomain: string }) {
  const [open, setOpen] = useState(false); const domain = storeDomain.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
  return <header className={styles.themeHeader}><a className={styles.themeBrand} href="/">{logoUrl ? <img src={logoUrl} alt={logoText} style={{ display:"block", maxHeight:42, maxWidth:180, objectFit:"contain" }}/> : logoText}</a><button className={styles.mobileMenuButton} type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open}>{open ? <X size={20}/> : <Menu size={20}/>}</button><nav className={styles.themeNav} data-open={open ? "true" : "false"}>{(links || []).map((link, index) => <a key={`${link.label}-${index}`} href={link.url || "#"} onClick={() => setOpen(false)}>{link.label}</a>)}</nav><div className={styles.themeActions}>{showSearch && <a className={styles.themeIconButton} href={domain ? `https://${domain}/search` : "/search"} aria-label="Search"><Search size={18}/></a>}{showAccount && <a className={styles.themeIconButton} href={domain ? `https://${domain}/account` : "/account"}>Account</a>}{showCart && <button className={styles.themeIconButton} type="button" aria-label="Open cart" onClick={() => window.dispatchEvent(new CustomEvent("visos:cart-open"))}><ShoppingBag size={18}/></button>}</div></header>;
}
