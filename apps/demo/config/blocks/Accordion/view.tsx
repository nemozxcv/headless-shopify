"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import styles from "../../widgets/widgets.module.css";
type Item = { title: string; content: string };
export default function AccordionView({ items, allowMultiple }: { items: Item[]; allowMultiple: boolean }) {
  const [open, setOpen] = useState<number[]>([0]);
  const toggle = (index: number) => setOpen((current) => current.includes(index) ? current.filter((value) => value !== index) : allowMultiple ? [...current, index] : [index]);
  return <div className={styles.accordion}>{(items || []).map((item, index) => { const expanded = open.includes(index); const panelId = `vos-accordion-panel-${index}`; return <section className={styles.accordionItem} key={`${item.title}-${index}`}><button className={styles.accordionTrigger} type="button" aria-expanded={expanded} aria-controls={panelId} onClick={() => toggle(index)}><span>{item.title}</span><ChevronDown size={17} style={{ transform: expanded ? "rotate(180deg)" : undefined, transition: "transform .18s ease" }}/></button>{expanded && <div className={styles.accordionPanel} id={panelId}>{item.content}</div>}</section>; })}</div>;
}
