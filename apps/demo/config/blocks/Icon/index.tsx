import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import { Icon as IconRenderer, iconField } from "../../components/Icon";

export type IconProps = WithLayout<{
  iconName: string;
  size: number;
  color: string;
  alignment: "left" | "center" | "right";
  accessibleLabel: string;
}>;

const IconInternal: ComponentConfig<IconProps> = {
  label: "Icon",
  fields: {
    iconName: { ...iconField, label: "Icon" },
    size: { type: "number", label: "Size", min: 12, max: 128 },
    color: { type: "text", label: "Icon Color" },
    alignment: {
      type: "radio",
      label: "Alignment",
      options: [
        { label: "Left", value: "left" },
        { label: "Center", value: "center" },
        { label: "Right", value: "right" },
      ],
    },
    accessibleLabel: { type: "text", label: "Accessible Label (optional)" },
  },
  defaultProps: {
    iconName: "sparkles",
    size: 32,
    color: "#111827",
    alignment: "left",
    accessibleLabel: "",
  },
  render: ({ iconName, size, color, alignment, accessibleLabel }) => (
    <div style={{ display: "flex", justifyContent: alignment === "center" ? "center" : alignment === "right" ? "flex-end" : "flex-start", width: "100%" }}>
      <span role={accessibleLabel ? "img" : undefined} aria-label={accessibleLabel || undefined}>
        <IconRenderer name={iconName} size={size} color={color} />
      </span>
    </div>
  ),
};

export const IconWidget = withLayout(IconInternal);
