import { CSSProperties, forwardRef, ReactNode, useId } from "react";
import {
  ComponentConfig,
  CustomField,
  DefaultComponentProps,
  ObjectField,
  SelectField,
} from "@/core/types";
import { FieldTab } from "@/core";
import { spacingOptions } from "../../options";
import { getClassNameFactory } from "@/core/lib";
import { FieldTabs } from "../FieldTabs";
import styles from "./styles.module.css";
import { RESPONSIVE_BREAKPOINTS } from "../../../lib/responsive";

const getClassName = getClassNameFactory("Layout", styles);

type LayoutFieldProps = {
  padding?: string;
  spanCol?: number;
  spanRow?: number;
  grow?: boolean;
};

/** Values that can be independently overridden at tablet and mobile breakpoints. */
export type ResponsiveDesignProps = {
  width?: string;
  maxWidth?: string;
  minWidth?: string;
  height?: string;
  minHeight?: string;
  maxHeight?: string;
  margin?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  padding?: string;
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  display?: "block" | "flex" | "grid" | "inline-flex" | "inline-grid";
  direction?: "row" | "row-reverse" | "column" | "column-reverse";
  flexWrap?: "nowrap" | "wrap" | "wrap-reverse";
  flexGrow?: number;
  flexShrink?: number;
  flexBasis?: string;
  alignItems?: "flex-start" | "center" | "flex-end" | "stretch" | "baseline";
  alignContent?: "flex-start" | "center" | "flex-end" | "stretch" | "space-between" | "space-around";
  alignSelf?: "auto" | "flex-start" | "center" | "flex-end" | "stretch";
  justifyContent?: "flex-start" | "center" | "flex-end" | "space-between" | "space-around" | "space-evenly";
  justifyItems?: "start" | "center" | "end" | "stretch";
  justifySelf?: "auto" | "start" | "center" | "end" | "stretch";
  gap?: number;
  rowGap?: number;
  columnGap?: number;
  columns?: number;
  gridRows?: number;
  gridTemplateColumns?: string;
  gridTemplateRows?: string;
  gridAutoFlow?: "row" | "column" | "dense" | "row dense" | "column dense";
  gridAutoRows?: string;
  gridAutoColumns?: string;
  order?: number;
  backgroundColor?: string;
  backgroundGradient?: string;
  backgroundImage?: string;
  backgroundSize?: "auto" | "cover" | "contain" | string;
  backgroundPosition?: string;
  backgroundRepeat?: "repeat" | "no-repeat" | "repeat-x" | "repeat-y";
  backgroundOverlay?: string;
  color?: string;
  borderRadius?: string;
  borderTopLeftRadius?: string;
  borderTopRightRadius?: string;
  borderBottomRightRadius?: string;
  borderBottomLeftRadius?: string;
  borderWidth?: string;
  borderTopWidth?: string;
  borderRightWidth?: string;
  borderBottomWidth?: string;
  borderLeftWidth?: string;
  borderStyle?: "none" | "solid" | "dashed" | "dotted" | "double";
  borderColor?: string;
  boxShadow?: string;
  opacity?: number;
  filter?: string;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textAlign?: "left" | "center" | "right" | "justify";
  textTransform?: "none" | "capitalize" | "uppercase" | "lowercase";
  textDecoration?: "none" | "underline" | "line-through" | "overline";
  position?: "static" | "relative" | "absolute" | "fixed" | "sticky";
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  zIndex?: number;
  overflow?: "visible" | "hidden" | "auto" | "scroll";
  boxSizing?: "content-box" | "border-box";
};

export type ResponsiveSettingsProps = {
  hideOnDesktop?: boolean;
  hideOnTablet?: boolean;
  hideOnMobile?: boolean;
  /** Tablet values inherit from desktop when omitted. */
  tablet?: ResponsiveDesignProps;
  /** Mobile values inherit from tablet, then desktop, when omitted. */
  mobile?: ResponsiveDesignProps;
};

export type VisualDesignProps = ResponsiveDesignProps & {
  hoverBackgroundColor?: string;
  hoverColor?: string;
  hoverBorderColor?: string;
  hoverBoxShadow?: string;
  hoverTransform?: string;
  transitionDuration?: number;
  transitionTimingFunction?: "ease" | "linear" | "ease-in" | "ease-out" | "ease-in-out";
  transform?: string;
  cursor?: "default" | "pointer" | "grab" | "not-allowed";
  tablet?: ResponsiveDesignProps;
  mobile?: ResponsiveDesignProps;
};

export type WithLayout<Props extends DefaultComponentProps> = Props & {
  layout?: LayoutFieldProps;
  design?: VisualDesignProps;
  responsive?: ResponsiveSettingsProps;
};

type LayoutProps = WithLayout<{
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}>;

const NoIcon = () => null;

export const verticalPaddingField: SelectField = {
  type: "select",
  label: "Vertical padding",
  options: [{ label: "0px", value: "0px" }, ...spacingOptions],
  ai: {
    required: false,
    instructions: "Vertical padding inside this component. Avoid padding both a parent and its child.",
  },
};

function ColorControl({
  value,
  onChange,
  readOnly,
}: {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}) {
  const textValue = typeof value === "string" ? value : "";
  const normalized = /^#[0-9a-f]{6}$/i.test(textValue)
    ? textValue
    : /^#[0-9a-f]{3}$/i.test(textValue)
      ? `#${textValue[1]}${textValue[1]}${textValue[2]}${textValue[2]}${textValue[3]}${textValue[3]}`
      : "#ffffff";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "36px minmax(0, 1fr)", gap: 7, alignItems: "center", width: "100%" }}>
      <input
        aria-label="Choose color"
        type="color"
        value={normalized}
        disabled={readOnly}
        onChange={(event) => onChange(event.target.value)}
        style={{ width: 34, height: 32, padding: 2, border: "1px solid #e4e7ec", borderRadius: 7, background: "#fff", cursor: readOnly ? "not-allowed" : "pointer" }}
      />
      <input
        aria-label="Color value"
        type="text"
        value={textValue}
        disabled={readOnly}
        placeholder="#ffffff or var(--vos-color-primary)"
        onChange={(event) => onChange(event.target.value)}
        style={{ width: "100%", minWidth: 0, height: 32, boxSizing: "border-box", padding: "0 9px", border: "1px solid #e4e7ec", borderRadius: 7, color: "#344054", font: "11px ui-monospace, SFMono-Regular, Menlo, monospace" }}
      />
      <select
        aria-label="Choose global color token"
        disabled={readOnly}
        value={/^var\(--vos-color-[a-z-]+\)$/.test(textValue) ? textValue.slice(4, -1) : ""}
        onChange={(event) => { if (event.target.value) onChange(`var(${event.target.value})`); }}
        style={{ gridColumn: "1 / -1", width: "100%", height: 29, padding: "0 7px", border: "1px solid #e4e7ec", borderRadius: 7, background: "#fff", color: "#667085", fontSize: 10 }}
      >
        <option value="">Use a global color token…</option>
        <option value="--vos-color-primary">Primary</option>
        <option value="--vos-color-primary-hover">Primary hover</option>
        <option value="--vos-color-secondary">Secondary</option>
        <option value="--vos-color-accent">Accent</option>
        <option value="--vos-color-text">Text</option>
        <option value="--vos-color-text-muted">Muted text</option>
        <option value="--vos-color-background">Background</option>
        <option value="--vos-color-surface">Surface</option>
        <option value="--vos-color-border">Border</option>
        <option value="--vos-color-success">Success</option>
        <option value="--vos-color-warning">Warning</option>
        <option value="--vos-color-danger">Danger</option>
      </select>
    </div>
  );
}

const colorField = (label: string): CustomField<string | undefined> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => (
    <ColorControl value={typeof value === "string" ? value : ""} onChange={onChange} readOnly={readOnly} />
  ),
});

const textField = (label: string, placeholder?: string) => ({
  type: "text" as const,
  label,
  placeholder,
});

const dimensionFields = {
  width: textField("Width", "100%, 480px, auto"),
  maxWidth: textField("Max width", "1280px"),
  minWidth: textField("Min width", "0"),
  height: textField("Height", "auto, 420px"),
  minHeight: textField("Min height", "200px"),
  maxHeight: textField("Max height", "720px"),
  margin: textField("Margin", "0 auto"),
  marginTop: textField("Margin top", "24px"),
  marginRight: textField("Margin right", "0"),
  marginBottom: textField("Margin bottom", "24px"),
  marginLeft: textField("Margin left", "0"),
  padding: textField("Padding", "24px"),
  paddingTop: textField("Padding top", "24px"),
  paddingRight: textField("Padding right", "24px"),
  paddingBottom: textField("Padding bottom", "24px"),
  paddingLeft: textField("Padding left", "24px"),
  gap: { type: "number" as const, label: "Gap (px)", min: 0, max: 500 },
  rowGap: { type: "number" as const, label: "Row gap (px)", min: 0, max: 500 },
  columnGap: { type: "number" as const, label: "Column gap (px)", min: 0, max: 500 },
};

const responsiveObjectFields: ObjectField<ResponsiveDesignProps>["objectFields"] = {
  ...dimensionFields,
  display: {
    type: "select",
    label: "Display",
    options: [
      { label: "Block", value: "block" },
      { label: "Flex", value: "flex" },
      { label: "Inline Flex", value: "inline-flex" },
      { label: "Grid", value: "grid" },
      { label: "Inline Grid", value: "inline-grid" },
    ],
  },
  direction: {
    type: "select",
    label: "Flex direction",
    options: [
      { label: "Row", value: "row" },
      { label: "Row reverse", value: "row-reverse" },
      { label: "Column", value: "column" },
      { label: "Column reverse", value: "column-reverse" },
    ],
  },
  flexWrap: {
    type: "select",
    label: "Flex wrap",
    options: [
      { label: "No wrap", value: "nowrap" },
      { label: "Wrap", value: "wrap" },
      { label: "Wrap reverse", value: "wrap-reverse" },
    ],
  },
  flexGrow: { type: "number", label: "Flex grow", min: 0, max: 10, step: 1 },
  flexShrink: { type: "number", label: "Flex shrink", min: 0, max: 10, step: 1 },
  flexBasis: textField("Flex basis", "auto, 240px, 50%"),
  alignItems: {
    type: "select",
    label: "Align items",
    options: [
      { label: "Start", value: "flex-start" },
      { label: "Center", value: "center" },
      { label: "End", value: "flex-end" },
      { label: "Stretch", value: "stretch" },
      { label: "Baseline", value: "baseline" },
    ],
  },
  alignContent: {
    type: "select",
    label: "Align content",
    options: [
      { label: "Start", value: "flex-start" },
      { label: "Center", value: "center" },
      { label: "End", value: "flex-end" },
      { label: "Stretch", value: "stretch" },
      { label: "Space between", value: "space-between" },
      { label: "Space around", value: "space-around" },
    ],
  },
  alignSelf: {
    type: "select",
    label: "Align self",
    options: [
      { label: "Auto", value: "auto" },
      { label: "Start", value: "flex-start" },
      { label: "Center", value: "center" },
      { label: "End", value: "flex-end" },
      { label: "Stretch", value: "stretch" },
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
      { label: "Space around", value: "space-around" },
      { label: "Space evenly", value: "space-evenly" },
    ],
  },
  justifyItems: {
    type: "select",
    label: "Justify items",
    options: [
      { label: "Start", value: "start" },
      { label: "Center", value: "center" },
      { label: "End", value: "end" },
      { label: "Stretch", value: "stretch" },
    ],
  },
  justifySelf: {
    type: "select",
    label: "Justify self",
    options: [
      { label: "Auto", value: "auto" },
      { label: "Start", value: "start" },
      { label: "Center", value: "center" },
      { label: "End", value: "end" },
      { label: "Stretch", value: "stretch" },
    ],
  },
  columns: { type: "number", label: "Grid columns", min: 1, max: 12 },
  gridRows: { type: "number", label: "Grid rows", min: 1, max: 24 },
  gridTemplateColumns: textField("Grid template columns", "repeat(3, minmax(0, 1fr))"),
  gridTemplateRows: textField("Grid template rows", "auto auto"),
  gridAutoFlow: {
    type: "select",
    label: "Grid auto flow",
    options: [
      { label: "Row", value: "row" },
      { label: "Column", value: "column" },
      { label: "Dense", value: "dense" },
      { label: "Row dense", value: "row dense" },
      { label: "Column dense", value: "column dense" },
    ],
  },
  gridAutoRows: textField("Grid auto rows", "minmax(120px, auto)"),
  gridAutoColumns: textField("Grid auto columns", "1fr"),
  order: { type: "number", label: "Order", min: -100, max: 100 },
  backgroundColor: colorField("Background color"),
  backgroundGradient: {
    type: "textarea",
    label: "Background gradient",
    placeholder: "linear-gradient(135deg, #ffffff, #f1f2f7)",
  },
  backgroundImage: textField("Background image URL", "https://example.com/image.jpg"),
  backgroundSize: {
    type: "select",
    label: "Background size",
    options: [
      { label: "Cover", value: "cover" },
      { label: "Contain", value: "contain" },
      { label: "Auto", value: "auto" },
    ],
  },
  backgroundPosition: textField("Background position", "center center"),
  backgroundRepeat: {
    type: "select",
    label: "Background repeat",
    options: [
      { label: "No repeat", value: "no-repeat" },
      { label: "Repeat", value: "repeat" },
      { label: "Repeat X", value: "repeat-x" },
      { label: "Repeat Y", value: "repeat-y" },
    ],
  },
  backgroundOverlay: colorField("Background overlay"),
  color: colorField("Text color"),
  borderRadius: textField("Border radius", "12px"),
  borderTopLeftRadius: textField("Top-left radius", "12px"),
  borderTopRightRadius: textField("Top-right radius", "12px"),
  borderBottomRightRadius: textField("Bottom-right radius", "12px"),
  borderBottomLeftRadius: textField("Bottom-left radius", "12px"),
  borderWidth: textField("Border width", "1px"),
  borderTopWidth: textField("Top border width", "1px"),
  borderRightWidth: textField("Right border width", "1px"),
  borderBottomWidth: textField("Bottom border width", "1px"),
  borderLeftWidth: textField("Left border width", "1px"),
  borderStyle: {
    type: "select",
    label: "Border style",
    options: [
      { label: "None", value: "none" },
      { label: "Solid", value: "solid" },
      { label: "Dashed", value: "dashed" },
      { label: "Dotted", value: "dotted" },
      { label: "Double", value: "double" },
    ],
  },
  borderColor: colorField("Border color"),
  boxShadow: textField("Box shadow", "0 8px 24px rgba(16, 24, 40, .08)"),
  opacity: { type: "number", label: "Opacity", min: 0, max: 1, step: 0.05 },
  filter: textField("CSS filter", "blur(0px), grayscale(1)"),
  fontFamily: textField("Font family", "var(--vos-font-body) or Inter, Arial, sans-serif"),
  fontSize: textField("Font size", "16px, 1.25rem"),
  fontWeight: textField("Font weight", "400, 600, 700"),
  lineHeight: textField("Line height", "1.5, 24px"),
  letterSpacing: textField("Letter spacing", "0.02em"),
  textAlign: {
    type: "select",
    label: "Text alignment",
    options: [
      { label: "Left", value: "left" },
      { label: "Center", value: "center" },
      { label: "Right", value: "right" },
      { label: "Justify", value: "justify" },
    ],
  },
  textTransform: {
    type: "select",
    label: "Text transform",
    options: [
      { label: "None", value: "none" },
      { label: "Capitalize", value: "capitalize" },
      { label: "Uppercase", value: "uppercase" },
      { label: "Lowercase", value: "lowercase" },
    ],
  },
  textDecoration: {
    type: "select",
    label: "Text decoration",
    options: [
      { label: "None", value: "none" },
      { label: "Underline", value: "underline" },
      { label: "Line through", value: "line-through" },
      { label: "Overline", value: "overline" },
    ],
  },
  position: {
    type: "select",
    label: "Position",
    options: [
      { label: "Static", value: "static" },
      { label: "Relative", value: "relative" },
      { label: "Absolute", value: "absolute" },
      { label: "Fixed", value: "fixed" },
      { label: "Sticky", value: "sticky" },
    ],
  },
  top: textField("Top", "0px"),
  right: textField("Right", "0px"),
  bottom: textField("Bottom", "0px"),
  left: textField("Left", "0px"),
  zIndex: { type: "number", label: "Z-index", min: -1000, max: 10000 },
  overflow: {
    type: "select",
    label: "Overflow",
    options: [
      { label: "Visible", value: "visible" },
      { label: "Hidden", value: "hidden" },
      { label: "Auto", value: "auto" },
      { label: "Scroll", value: "scroll" },
    ],
  },
  boxSizing: {
    type: "select",
    label: "Box sizing",
    options: [
      { label: "Border box", value: "border-box" },
      { label: "Content box", value: "content-box" },
    ],
  },
};

const designField: ObjectField<VisualDesignProps> = {
  type: "object",
  label: "Design controls",
  collapsible: true,
  defaultExpanded: true,
  objectFields: {
    ...responsiveObjectFields,
    hoverBackgroundColor: colorField("Hover background"),
    hoverColor: colorField("Hover text color"),
    hoverBorderColor: colorField("Hover border color"),
    hoverBoxShadow: textField("Hover shadow", "0 12px 30px rgba(16, 24, 40, .14)"),
    hoverTransform: textField("Hover transform", "translateY(-2px)"),
    transitionDuration: { type: "number", label: "Transition duration (ms)", min: 0, max: 2000 },
    transitionTimingFunction: {
      type: "select",
      label: "Transition easing",
      options: [
        { label: "Ease", value: "ease" },
        { label: "Linear", value: "linear" },
        { label: "Ease in", value: "ease-in" },
        { label: "Ease out", value: "ease-out" },
        { label: "Ease in-out", value: "ease-in-out" },
      ],
    },
    transform: textField("Transform", "translateY(0), scale(1)"),
    cursor: {
      type: "select",
      label: "Cursor",
      options: [
        { label: "Default", value: "default" },
        { label: "Pointer", value: "pointer" },
        { label: "Grab", value: "grab" },
        { label: "Not allowed", value: "not-allowed" },
      ],
    },
  },
};

const visibilityField = (label: string) => ({
  type: "radio" as const,
  label,
  options: [
    { label: "Show", value: false },
    { label: "Hide", value: true },
  ],
});

export const responsiveField: ObjectField<ResponsiveSettingsProps> = {
  type: "object",
  label: "Responsive settings",
  collapsible: true,
  defaultExpanded: true,
  objectFields: {
    hideOnDesktop: visibilityField("Desktop visibility"),
    hideOnTablet: visibilityField("Tablet visibility"),
    hideOnMobile: visibilityField("Mobile visibility"),
    tablet: {
      type: "object",
      label: "Tablet overrides · 768–1024px",
      collapsible: true,
      defaultExpanded: false,
      objectFields: responsiveObjectFields,
    },
    mobile: {
      type: "object",
      label: "Mobile overrides · ≤767px",
      collapsible: true,
      defaultExpanded: false,
      objectFields: responsiveObjectFields,
    },
  },
};

export const layoutField: ObjectField<LayoutFieldProps> = {
  type: "object",
  label: "Layout",
  labelIcon: <NoIcon />,
  collapsible: true,
  defaultExpanded: true,
  variant: "flush",
  objectFields: {
    spanCol: { label: "Grid columns", type: "number", min: 1, max: 12 },
    spanRow: { label: "Grid rows", type: "number", min: 1, max: 12 },
    grow: {
      label: "Flex grow",
      type: "radio",
      options: [
        { label: "True", value: true },
        { label: "False", value: false },
      ],
    },
    padding: verticalPaddingField,
  },
};

function safeCssValue(value: unknown): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const normalized = String(value).trim();
  if (!normalized || /[;{}<>\\`\n\r]/.test(normalized)) return undefined;
  if (/expression\s*\(|javascript\s*:/i.test(normalized)) return undefined;
  if (!/^[a-zA-Z0-9#.,%()\s_!+'"*/-]+$/.test(normalized)) return undefined;
  return normalized;
}

function safeImageUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return undefined;
    return parsed.href.replace(/["\\\n\r]/g, "");
  } catch {
    return undefined;
  }
}

function toCssRules(design: ResponsiveDesignProps): string {
  const rules: string[] = [];
  const map: Array<[keyof ResponsiveDesignProps, string]> = [
    ["width", "width"], ["maxWidth", "max-width"], ["minWidth", "min-width"],
    ["height", "height"], ["minHeight", "min-height"], ["maxHeight", "max-height"],
    ["margin", "margin"], ["marginTop", "margin-top"], ["marginRight", "margin-right"],
    ["marginBottom", "margin-bottom"], ["marginLeft", "margin-left"],
    ["padding", "padding"], ["paddingTop", "padding-top"], ["paddingRight", "padding-right"],
    ["paddingBottom", "padding-bottom"], ["paddingLeft", "padding-left"],
    ["display", "display"], ["alignItems", "align-items"], ["alignContent", "align-content"],
    ["alignSelf", "align-self"], ["justifyContent", "justify-content"], ["justifyItems", "justify-items"],
    ["justifySelf", "justify-self"], ["flexWrap", "flex-wrap"], ["flexGrow", "flex-grow"],
    ["flexShrink", "flex-shrink"], ["flexBasis", "flex-basis"],
    ["backgroundColor", "background-color"], ["color", "color"],
    ["backgroundSize", "background-size"], ["backgroundPosition", "background-position"],
    ["backgroundRepeat", "background-repeat"],
    ["borderRadius", "border-radius"], ["borderTopLeftRadius", "border-top-left-radius"],
    ["borderTopRightRadius", "border-top-right-radius"], ["borderBottomRightRadius", "border-bottom-right-radius"],
    ["borderBottomLeftRadius", "border-bottom-left-radius"], ["borderWidth", "border-width"],
    ["borderTopWidth", "border-top-width"], ["borderRightWidth", "border-right-width"],
    ["borderBottomWidth", "border-bottom-width"], ["borderLeftWidth", "border-left-width"],
    ["borderStyle", "border-style"], ["borderColor", "border-color"],
    ["boxShadow", "box-shadow"], ["opacity", "opacity"], ["filter", "filter"],
    ["fontFamily", "font-family"], ["fontSize", "font-size"], ["fontWeight", "font-weight"],
    ["lineHeight", "line-height"], ["letterSpacing", "letter-spacing"], ["textAlign", "text-align"],
    ["textTransform", "text-transform"], ["textDecoration", "text-decoration"],
    ["position", "position"], ["top", "top"], ["right", "right"], ["bottom", "bottom"],
    ["left", "left"], ["zIndex", "z-index"], ["overflow", "overflow"], ["boxSizing", "box-sizing"],
    ["gridTemplateColumns", "grid-template-columns"], ["gridTemplateRows", "grid-template-rows"],
    ["gridAutoFlow", "grid-auto-flow"], ["gridAutoRows", "grid-auto-rows"], ["gridAutoColumns", "grid-auto-columns"],
    ["order", "order"],
  ];

  for (const [key, cssName] of map) {
    const value = safeCssValue(design[key]);
    if (value !== undefined) rules.push(`${cssName}:${value}`);
  }

  const direction = design.direction;
  if (direction && ["row", "row-reverse", "column", "column-reverse"].includes(direction)) {
    rules.push(`flex-direction:${direction}`);
  }

  const columns = typeof design.columns === "number" ? Math.max(1, Math.min(12, design.columns)) : undefined;
  if (columns && !design.gridTemplateColumns) rules.push(`grid-template-columns:repeat(${columns},minmax(0,1fr))`);
  const rows = typeof design.gridRows === "number" ? Math.max(1, Math.min(24, design.gridRows)) : undefined;
  if (rows && !design.gridTemplateRows) rules.push(`grid-template-rows:repeat(${rows},minmax(0,auto))`);

  const numericLengthKeys: Array<[keyof ResponsiveDesignProps, string]> = [
    ["gap", "gap"], ["rowGap", "row-gap"], ["columnGap", "column-gap"],
  ];
  for (const [key, property] of numericLengthKeys) {
    const value = design[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      rules.push(`${property}:${Math.max(0, Math.min(1000, value))}px`);
    }
  }

  const gradient = typeof design.backgroundGradient === "string" ? design.backgroundGradient.trim() : "";
  const safeGradient = /^(repeating-)?(linear|radial|conic)-gradient\(/i.test(gradient)
    ? safeCssValue(gradient)
    : undefined;
  const imageUrl = safeImageUrl(design.backgroundImage);
  const overlay = safeCssValue(design.backgroundOverlay);
  const backgroundLayers: string[] = [];
  if (overlay) backgroundLayers.push(`linear-gradient(${overlay},${overlay})`);
  if (safeGradient) backgroundLayers.push(safeGradient);
  if (imageUrl) backgroundLayers.push(`url("${imageUrl}")`);
  if (backgroundLayers.length) rules.push(`background-image:${backgroundLayers.join(",")}`);

  return rules.join(";");
}

const Layout = forwardRef<HTMLDivElement, LayoutProps>(
  ({ children, className, layout, design, responsive, style }, ref) => {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const responsiveClass = `visual-design-${generatedId}`;
    // New responsive settings take precedence; legacy design.tablet/mobile values remain supported.
    const tabletRules = toCssRules({ ...(design?.tablet || {}), ...(responsive?.tablet || {}) });
    const mobileRules = toCssRules({ ...(design?.mobile || {}), ...(responsive?.mobile || {}) });
    const baseRules = toCssRules(design || {});
    const hoverBackground = safeCssValue(design?.hoverBackgroundColor);
    const hoverColor = safeCssValue(design?.hoverColor);
    const hoverBorder = safeCssValue(design?.hoverBorderColor);
    const hoverShadow = safeCssValue(design?.hoverBoxShadow);
    const hoverTransform = safeCssValue(design?.hoverTransform);
    const transitionDuration = typeof design?.transitionDuration === "number"
      ? Math.max(0, Math.min(2000, design.transitionDuration))
      : 180;
    const transitionTiming = design?.transitionTimingFunction || "ease";
    const hoverRules = [
      hoverBackground ? `background-color:${hoverBackground}` : "",
      hoverColor ? `color:${hoverColor}` : "",
      hoverBorder ? `border-color:${hoverBorder}` : "",
      hoverShadow ? `box-shadow:${hoverShadow}` : "",
      hoverTransform ? `transform:${hoverTransform}` : "",
    ].filter(Boolean).join(";");
    const visibilityRules = [
      responsive?.hideOnDesktop
        ? `@media(min-width:${RESPONSIVE_BREAKPOINTS.desktop.min}px){.${responsiveClass}{display:none!important;}}`
        : "",
      responsive?.hideOnTablet
        ? `@media(min-width:${RESPONSIVE_BREAKPOINTS.tablet.min}px) and (max-width:${RESPONSIVE_BREAKPOINTS.tablet.max}px){.${responsiveClass}{display:none!important;}}`
        : "",
      responsive?.hideOnMobile
        ? `@media(max-width:${RESPONSIVE_BREAKPOINTS.mobile.max}px){.${responsiveClass}{display:none!important;}}`
        : "",
    ].filter(Boolean).join("\n");

    const visualStyle: CSSProperties = {
      gridColumn: layout?.spanCol ? `span ${Math.max(Math.min(layout.spanCol, 12), 1)}` : undefined,
      gridRow: layout?.spanRow ? `span ${Math.max(Math.min(layout.spanRow, 12), 1)}` : undefined,
      paddingTop: layout?.padding,
      paddingBottom: layout?.padding,
      flex: layout?.grow ? "1 1 0" : undefined,
      cursor: design?.cursor,
      transform: safeCssValue(design?.transform),
      transition: `all ${transitionDuration}ms ${transitionTiming}`,
      ...style,
    };

    return (
      <div className={`${className || ""} ${responsiveClass}`} style={visualStyle} ref={ref}>
        {(tabletRules || mobileRules || baseRules || hoverRules || visibilityRules) && (
          <style>{`
            .${responsiveClass}{${baseRules}}
            @media(max-width:${RESPONSIVE_BREAKPOINTS.tablet.max}px){.${responsiveClass}{${tabletRules}}}
            @media(max-width:${RESPONSIVE_BREAKPOINTS.mobile.max}px){.${responsiveClass}{${mobileRules}}}
            ${visibilityRules}
            ${hoverRules ? `.${responsiveClass}:hover{${hoverRules}}` : ""}
          `}</style>
        )}
        {children}
      </div>
    );
  }
);

Layout.displayName = "Layout";
export { Layout };

export function withLayout<ThisComponentConfig extends ComponentConfig<any> = ComponentConfig>(componentConfig: ThisComponentConfig): ThisComponentConfig {
  const originalRenderFields = componentConfig.renderFields;
  return {
    ...componentConfig,
    fields: {
      ...componentConfig.fields,
      layout: layoutField,
      design: designField,
      responsive: responsiveField,
    },
    defaultProps: {
      ...componentConfig.defaultProps,
      layout: {
        spanCol: 1,
        spanRow: 1,
        padding: "0px",
        grow: false,
        ...componentConfig.defaultProps?.layout,
      },
      design: {
        width: "100%",
        display: "block",
        ...componentConfig.defaultProps?.design,
      },
      responsive: {
        hideOnDesktop: false,
        hideOnTablet: false,
        hideOnMobile: false,
        ...componentConfig.defaultProps?.responsive,
      },
    },
    renderFields: (params) => (
      <>
        {originalRenderFields
          ? originalRenderFields(params)
          : (() => {
              const otherFields = Object.fromEntries(
                Object.entries(params.fields).filter(([key]) => key !== "layout" && key !== "design" && key !== "responsive")
              );
              return <FieldTabs content={Object.values(otherFields)} appearance={params.fields.layout} />;
            })()}
        <FieldTab label="Responsive">{params.fields.responsive}</FieldTab>
        <FieldTab label="Style">{params.fields.design}</FieldTab>
      </>
    ),
    resolveFields: async (data, params) => {
      const fields = componentConfig.resolveFields
        ? await componentConfig.resolveFields(data, params)
        : componentConfig.fields;
      if (params.parent?.type === "Grid") {
        return {
          ...fields,
          layout: { ...layoutField, objectFields: { spanCol: layoutField.objectFields.spanCol, spanRow: layoutField.objectFields.spanRow, padding: layoutField.objectFields.padding } },
          design: designField,
          responsive: responsiveField,
        };
      }
      if (params.parent?.type === "Flex") {
        return {
          ...fields,
          layout: { ...layoutField, objectFields: { grow: layoutField.objectFields.grow, padding: layoutField.objectFields.padding } },
          design: designField,
          responsive: responsiveField,
        };
      }
      return { ...fields, layout: { ...layoutField, objectFields: { padding: layoutField.objectFields.padding } }, design: designField, responsive: responsiveField };
    },
    inline: true,
    render: (props: any) => (
      <Layout className={getClassName()} layout={props.layout as LayoutFieldProps} design={props.design as VisualDesignProps} responsive={props.responsive as ResponsiveSettingsProps} ref={props.puck.dragRef}>
        {componentConfig.render(props)}
      </Layout>
    ),
  };
}
