import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import styles from "../../widgets/widgets.module.css";
export type DividerProps = WithLayout<{ orientation: "horizontal" | "vertical"; color: string; thickness: number; spacing: number; style: "solid" | "dashed" | "dotted" | "double"; width: string }>;
const DividerInternal: ComponentConfig<DividerProps> = {
  label: "Divider",
  fields: {
    orientation: { type: "radio", label: "Orientation", options: [{ label: "Horizontal", value: "horizontal" }, { label: "Vertical", value: "vertical" }] },
    color: { type: "text", label: "Color" },
    thickness: { type: "number", label: "Thickness (px)", min: 1, max: 12 },
    spacing: { type: "number", label: "Spacing (px)", min: 0, max: 120 },
    style: { type: "select", label: "Line style", options: [{ label: "Solid", value: "solid" }, { label: "Dashed", value: "dashed" }, { label: "Dotted", value: "dotted" }, { label: "Double", value: "double" }] },
    width: { type: "text", label: "Width (e.g. 100%, 240px)" },
  },
  defaultProps: { orientation: "horizontal", color: "#e5e7eb", thickness: 1, spacing: 16, style: "solid", width: "100%" },
  render: ({ orientation, color, thickness, spacing, style, width }) => orientation === "vertical"
    ? <div role="separator" aria-orientation="vertical" className={styles.dividerVertical} style={{ borderLeftColor: color, borderLeftWidth: thickness, borderLeftStyle: style, marginLeft: spacing, marginRight: spacing }} />
    : <hr className={styles.divider} style={{ borderTopColor: color, borderTopWidth: thickness, borderTopStyle: style, marginTop: spacing, marginBottom: spacing, width }} />,
};
export const Divider = withLayout(DividerInternal);
