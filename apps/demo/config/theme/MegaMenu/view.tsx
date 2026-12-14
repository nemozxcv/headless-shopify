"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { MegaMenuLink } from "./types";
import styles from "../../widgets/widgets.module.css";
export default function MegaMenuView({ label, links, intro }: { label: string; links: MegaMenuLink[]; intro: string }) { const [open,setOpen]=useState(false); return <div className={styles.megaMenu} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}><button className={styles.themeIconButton} type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>{label}<ChevronDown size={14}/></button>{open && <div className={styles.megaMenuPanel}><p style={{ margin:"0 0 8px", color:"#667085", fontSize:12 }}>{intro}</p>{links.map((link,index)=><a key={`${link.label}-${index}`} href={link.url}>{link.label}</a>)}</div>}</div>; }
