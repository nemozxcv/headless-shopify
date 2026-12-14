import { ComponentConfig, Slot } from "@/core/types";
import type { SlotComponent } from "@/core";
import { useId, type CSSProperties } from "react";
import { WithLayout, withLayout } from "../../components/Layout";
import styles from "../../widgets/widgets.module.css";
import { buildResponsiveLayoutRules } from "../../../lib/responsive";

export type ColumnsProps = WithLayout<{ columns: number; gap: number; items: Slot }>;
function ColumnsRenderer({ columns, gap, items: Items, responsive }: { columns: number; gap: number; items: SlotComponent; responsive?: ColumnsProps["responsive"] }) {
  const id = `vos-columns-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tabletRules = buildResponsiveLayoutRules(responsive?.tablet, "grid");
  const mobileRules = buildResponsiveLayoutRules(responsive?.mobile, "grid");
  const tabletFallback = tabletRules || `grid-template-columns:repeat(${Math.min(columns, 2)},minmax(0,1fr))`;
  const mobileFallback = mobileRules || "grid-template-columns:1fr";
  return <><style>{`@media(max-width:1024px){.${id}{${tabletFallback.split(";").map((rule) => `${rule}!important`).join(";")}}}@media(max-width:767px){.${id}{${mobileFallback.split(";").map((rule) => `${rule}!important`).join(";")}}}`}</style><Items as="div" className={`${styles.columns} ${id}`} style={{ "--columns": Math.max(1, Math.min(6, columns)), gap } as CSSProperties} /></>;
}
const ColumnsInternal: ComponentConfig<ColumnsProps> = {
  label: "Columns",
  fields: {
    columns: { type: "number", label: "Columns", min: 1, max: 6 },
    gap: { type: "number", label: "Column gap (px)", min: 0 },
    items: { type: "slot", label: "Column content" },
  },
  defaultProps: { columns: 2, gap: 24, items: [] },
  render: ({ columns, gap, items: Items, responsive }) => <ColumnsRenderer columns={columns} gap={gap} items={Items} responsive={responsive} />,
};
export const Columns = withLayout(ColumnsInternal);
