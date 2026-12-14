"use client";
import { useState } from "react";
import { X } from "lucide-react";
import styles from "../../widgets/widgets.module.css";
export default function AnnouncementBarView({ message, href, linkLabel, dismissible, background, color }: { message: string; href: string; linkLabel: string; dismissible: boolean; background: string; color: string }) { const [visible,setVisible]=useState(true); if (!visible) return null; return <div className={styles.announcement} style={{ "--announcement-bg": background, "--announcement-color": color } as React.CSSProperties}><span>{message}</span>{href && <a href={href}>{linkLabel}</a>}{dismissible && <button className={styles.announcementClose} type="button" aria-label="Dismiss announcement" onClick={() => setVisible(false)}><X size={15}/></button>}</div>; }
