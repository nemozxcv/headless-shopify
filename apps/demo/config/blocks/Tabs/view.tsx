"use client";
import { useState } from "react";
import styles from "../../widgets/widgets.module.css";
type Item = { label: string; content: string };
export default function TabsView({ items, orientation }: { items: Item[]; orientation: "horizontal" | "vertical" }) {
  const [active, setActive] = useState(0);
  return <div className={styles.tabs} style={{ gridTemplateColumns: orientation === "vertical" ? "minmax(120px, 220px) minmax(0,1fr)" : undefined }}>
    <div className={styles.tabsList} role="tablist" aria-orientation={orientation} style={{ flexDirection: orientation === "vertical" ? "column" : "row", borderBottom: orientation === "vertical" ? 0 : undefined, borderRight: orientation === "vertical" ? "1px solid var(--vos-color-border,#e5e7eb)" : undefined }}>
      {(items || []).map((item, index) => <button key={`${item.label}-${index}`} className={styles.tabButton} role="tab" type="button" aria-selected={active === index} onClick={() => setActive(index)}>{item.label}</button>)}
    </div>
    <div className={styles.tabPanel} role="tabpanel">{items?.[active]?.content || "Add tab content in the inspector."}</div>
  </div>;
}
