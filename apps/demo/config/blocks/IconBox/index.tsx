import type { ComponentConfig } from "@/core/types";
import { ShieldCheck, Zap, Truck, Heart, Star, Headphones, Leaf, Gift, type LucideIcon } from "lucide-react";
import { WithLayout, withLayout } from "../../components/Layout";
import styles from "../../widgets/widgets.module.css";
export type IconBoxProps = WithLayout<{ icon: string; title: string; description: string; href: string; iconColor: string; iconBackground: string; iconSize: number; iconPosition: "left" | "top" }>;
const iconMap: Record<string, LucideIcon> = { ShieldCheck, Zap, Truck, Heart, Star, Headphones, Leaf, Gift };
const IconBoxInternal: ComponentConfig<IconBoxProps> = {
  label: "Icon Box",
  fields: {
    icon: { type: "select", label: "Icon", options: Object.keys(iconMap).map((key) => ({ label: key, value: key })) },
    title: { type: "text", label: "Title" },
    description: { type: "textarea", label: "Description" },
    href: { type: "text", label: "Link URL" },
    iconColor: { type: "text", label: "Icon color" },
    iconBackground: { type: "text", label: "Icon background" },
    iconSize: { type: "number", label: "Icon size", min: 16, max: 56 },
    iconPosition: { type: "radio", label: "Icon position", options: [{ label: "Left", value: "left" }, { label: "Top", value: "top" }] },
  },
  defaultProps: { icon: "ShieldCheck", title: "Premium quality", description: "Add a concise benefit or feature description.", href: "", iconColor: "#ffffff", iconBackground: "#111827", iconSize: 22, iconPosition: "left" },
  render: ({ icon, title, description, href, iconColor, iconBackground, iconSize, iconPosition }) => {
    const Icon = iconMap[icon] || ShieldCheck;
    const content = <><span className={styles.iconBoxIcon} style={{ color: iconColor, background: iconBackground, flexBasis: 44, width: 44, height: 44 }}><Icon size={iconSize} /></span><span className={styles.iconBoxBody}><h3>{title}</h3><p>{description}</p></span></>;
    return href ? <a className={styles.iconBox} href={href} style={{ textDecoration: "none", color: "inherit", flexDirection: iconPosition === "top" ? "column" : "row" }}>{content}</a> : <div className={styles.iconBox} style={{ flexDirection: iconPosition === "top" ? "column" : "row" }}>{content}</div>;
  },
};
export const IconBox = withLayout(IconBoxInternal);
