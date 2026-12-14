import React, { useId } from "react";
import { ComponentConfig, Slot } from "@/core/types";
import type { SlotComponent } from "@/core";
import styles from "./styles.module.css";
import { getClassNameFactory } from "@/core/lib";
import { Section } from "../../components/Section";
import { WithLayout, withLayout } from "../../components/Layout";
import { FieldTabs } from "../../components/FieldTabs";
import { buildResponsiveLayoutRules } from "../../../lib/responsive";

const getClassName = getClassNameFactory("Grid", styles);

export type GridProps = WithLayout<{
  numColumns: number;
  gap: number;
  items: Slot;
}>;


function GridRenderer({
  gap,
  numColumns,
  items: Items,
  responsive,
}: {
  gap: number;
  numColumns: number;
  items: SlotComponent;
  responsive?: GridProps["responsive"];
}) {
  const id = `vos-grid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tabletRules = buildResponsiveLayoutRules(responsive?.tablet, "grid");
  const mobileRules = buildResponsiveLayoutRules(responsive?.mobile, "grid");

  return (
    <>
      {(tabletRules || mobileRules) && (
        <style>{`
          ${tabletRules ? `@media(max-width:1024px){.${id}{${tabletRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}
          ${mobileRules ? `@media(max-width:767px){.${id}{${mobileRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}
        `}</style>
      )}
      <Section>
        <Items
          as="div"
          className={`${getClassName()} ${id}`}
          style={{
            gap,
            gridTemplateColumns: `repeat(${Math.max(1, Math.min(12, numColumns || 1))}, minmax(0, 1fr))`,
          }}
        />
      </Section>
    </>
  );
}

export const GridInternal: ComponentConfig<GridProps> = {
  ai: {
    instructions:
      "Lays out children in equal-width columns that stack below 768px. Don't use this unless asked by the user explicitly.",
  },
  fields: {
    numColumns: { type: "number", label: "Number of columns", min: 1, max: 12 },
    gap: {
      label: "Gap",
      type: "number",
      min: 0,
      ai: { instructions: "The gap between children, in pixels." },
    },
    items: {
      type: "slot",
      disallow: ["Hero", "Stats", "Logos", "FeatureGrid", "CTA", "FAQ", "Steps", "FeatureSplit", "Bento"],
    },
  },
  renderFields: ({ fields }) => <FieldTabs appearance={[fields.numColumns, fields.gap, fields.layout]} />,
  defaultProps: { numColumns: 4, gap: 24, items: [] },
  render: (props) => (
    <GridRenderer
      gap={props.gap}
      numColumns={props.numColumns}
      items={props.items}
      responsive={props.responsive}
    />
  ),
};

export const Grid = withLayout(GridInternal);
