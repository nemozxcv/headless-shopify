import { useId } from "react";
import { ComponentConfig, Slot } from "@/core/types";
import type { SlotComponent } from "@/core";
import { FieldTabs } from "../../components/FieldTabs";
import { WithLayout, withLayout } from "../../components/Layout";
import { buildResponsiveLayoutRules } from "../../../lib/responsive";
import styles from "./styles.module.css";

type ContainerChildSlot = Slot;

export type ContainerProps = WithLayout<{
  label: string;
  display: "flex" | "grid" | "block";
  direction: "row" | "column";
  justifyContent: "flex-start" | "center" | "flex-end" | "space-between";
  alignItems: "flex-start" | "center" | "flex-end" | "stretch";
  gap: number;
  columns: number;
  items: ContainerChildSlot;
}>;

function ContainerRenderer({
  display,
  direction,
  justifyContent,
  alignItems,
  gap,
  columns,
  items: Items,
  responsive,
}: {
  display: ContainerProps["display"];
  direction: ContainerProps["direction"];
  justifyContent: ContainerProps["justifyContent"];
  alignItems: ContainerProps["alignItems"];
  gap: number;
  columns: number;
  items: SlotComponent;
  responsive?: ContainerProps["responsive"];
}) {
  const id = `vos-container-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tabletRules = buildResponsiveLayoutRules(responsive?.tablet, "container");
  const mobileRules = buildResponsiveLayoutRules(responsive?.mobile, "container");

  return (
    <>
      {(tabletRules || mobileRules) && (
        <style>{`
          ${tabletRules ? `@media(max-width:1024px){.${id}{${tabletRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}
          ${mobileRules ? `@media(max-width:767px){.${id}{${mobileRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}
        `}</style>
      )}
      <Items
        className={`${styles.containerItems} ${id}`}
        style={{
          display,
          flexDirection: direction,
          justifyContent,
          alignItems,
          gap,
          gridTemplateColumns: `repeat(${Math.max(1, Math.min(12, columns || 1))}, minmax(0, 1fr))`,
        }}
      />
    </>
  );
}

const ContainerInternal: ComponentConfig<ContainerProps> = {
  label: "Container",
  fields: {
    label: { type: "text", label: "Navigator label" },
    display: {
      type: "radio",
      label: "Display",
      options: [
        { label: "Flex", value: "flex" },
        { label: "Grid", value: "grid" },
        { label: "Block", value: "block" },
      ],
    },
    direction: {
      type: "radio",
      label: "Direction",
      options: [
        { label: "Row", value: "row" },
        { label: "Column", value: "column" },
      ],
    },
    justifyContent: {
      type: "select",
      label: "Justify content",
      options: [
        { label: "Start", value: "flex-start" },
        { label: "Center", value: "center" },
        { label: "End", value: "flex-end" },
        { label: "Space between", value: "space-between" },
      ],
    },
    alignItems: {
      type: "select",
      label: "Align items",
      options: [
        { label: "Start", value: "flex-start" },
        { label: "Center", value: "center" },
        { label: "End", value: "flex-end" },
        { label: "Stretch", value: "stretch" },
      ],
    },
    gap: { type: "number", label: "Gap (px)", min: 0 },
    columns: { type: "number", label: "Grid columns", min: 1, max: 12 },
    items: { type: "slot", label: "Children" },
  },
  renderFields: ({ fields }) => (
    <FieldTabs
      content={[fields.label, fields.items]}
      appearance={[fields.display, fields.direction, fields.justifyContent, fields.alignItems, fields.gap, fields.columns, fields.layout]}
    />
  ),
  defaultProps: {
    label: "Container",
    display: "flex",
    direction: "column",
    justifyContent: "flex-start",
    alignItems: "stretch",
    gap: 24,
    columns: 3,
    items: [],
  },
  render: (props) => <ContainerRenderer {...props} />,
};

export const Container = withLayout(ContainerInternal);
