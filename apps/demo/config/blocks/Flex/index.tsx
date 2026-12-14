import React, { useId } from "react";
import { ComponentConfig, Slot } from "@/core/types";
import type { SlotComponent } from "@/core";
import styles from "./styles.module.css";
import { getClassNameFactory } from "@/core/lib";
import { Section } from "../../components/Section";
import { WithLayout, withLayout } from "../../components/Layout";
import { FieldTabs } from "../../components/FieldTabs";
import { buildResponsiveLayoutRules } from "../../../lib/responsive";

const getClassName = getClassNameFactory("Flex", styles);

export type FlexProps = WithLayout<{
  justifyContent: "start" | "center" | "end";
  direction: "row" | "column";
  gap: number;
  wrap: "wrap" | "nowrap";
  items: Slot;
  alignItems: "start" | "center" | "end";
}>;

function FlexRenderer({
  justifyContent,
  direction,
  gap,
  wrap,
  alignItems,
  items: Items,
  responsive,
}: {
  justifyContent: FlexProps["justifyContent"];
  direction: FlexProps["direction"];
  gap: number;
  wrap: FlexProps["wrap"];
  alignItems: FlexProps["alignItems"];
  items: SlotComponent;
  responsive?: FlexProps["responsive"];
}) {
  const id = `vos-flex-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tabletRules = buildResponsiveLayoutRules(responsive?.tablet, "flex");
  const mobileRules = buildResponsiveLayoutRules(responsive?.mobile, "flex");

  return (
    <>
      {(tabletRules || mobileRules) && (
        <style>{`
          ${tabletRules ? `@media(max-width:1024px){.${id}{${tabletRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}
          ${mobileRules ? `@media(max-width:767px){.${id}{${mobileRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}
        `}</style>
      )}
      <Section style={{ height: "100%" }}>
        <Items
          className={`${getClassName()} ${id}`}
          style={{
            justifyContent,
            flexDirection: direction,
            gap,
            flexWrap: wrap,
            alignItems,
          }}
        />
      </Section>
    </>
  );
}

const FlexInternal: ComponentConfig<FlexProps> = {
  ai: {
    instructions:
      "Lays out children in a flexible row or column. Don't use this unless asked by the user explicitly.",
  },
  fields: {
    direction: {
      label: "Direction",
      type: "radio",
      options: [{ label: "Row", value: "row" }, { label: "Column", value: "column" }],
    },
    justifyContent: {
      label: "Justify content",
      type: "radio",
      options: [{ label: "Start", value: "start" }, { label: "Center", value: "center" }, { label: "End", value: "end" }],
      ai: { instructions: "Controls how the flex container distributes space along the main axis." },
    },
    alignItems: {
      label: "Align items",
      type: "radio",
      options: [{ label: "Start", value: "start" }, { label: "Center", value: "center" }, { label: "End", value: "end" }],
      ai: { instructions: "Controls how the flex container aligns items along the cross axis." },
    },
    gap: { label: "Gap", type: "number", min: 0, ai: { instructions: "The gap between children, in pixels." } },
    wrap: {
      label: "Wrap",
      type: "radio",
      ai: { instructions: "Use wrap to move children onto new lines when needed." },
      options: [{ label: "True", value: "wrap" }, { label: "False", value: "nowrap" }],
    },
    items: {
      type: "slot",
      disallow: ["Hero", "Stats", "Logos", "FeatureGrid", "CTA", "FAQ", "Steps", "FeatureSplit", "Bento"],
    },
  },
  renderFields: ({ fields }) => (
    <FieldTabs appearance={[fields.direction, fields.justifyContent, fields.alignItems, fields.gap, fields.wrap, fields.layout]} />
  ),
  defaultProps: {
    justifyContent: "start",
    alignItems: "start",
    direction: "row",
    gap: 24,
    wrap: "wrap",
    layout: { grow: true },
    items: [],
  },
  render: (props) => <FlexRenderer {...props} />,
};

export const Flex = withLayout(FlexInternal);
