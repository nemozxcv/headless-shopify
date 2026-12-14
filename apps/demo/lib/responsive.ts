export const RESPONSIVE_BREAKPOINTS = {
  desktop: { min: 1025, label: "Desktop", shortLabel: "DESKTOP" },
  tablet: { min: 768, max: 1024, label: "Tablet", shortLabel: "TABLET" },
  mobile: { max: 767, label: "Mobile", shortLabel: "MOBILE" },
} as const;

export type ResponsiveBreakpoint = keyof typeof RESPONSIVE_BREAKPOINTS;
export type ResponsiveViewportWidth = number | "100%";

export function getResponsiveBreakpoint(width: ResponsiveViewportWidth | undefined): ResponsiveBreakpoint {
  if (typeof width !== "number") return "desktop";
  if (width <= RESPONSIVE_BREAKPOINTS.mobile.max) return "mobile";
  if (width <= RESPONSIVE_BREAKPOINTS.tablet.max) return "tablet";
  return "desktop";
}

export function getResponsiveBreakpointLabel(width: ResponsiveViewportWidth | undefined): string {
  return RESPONSIVE_BREAKPOINTS[getResponsiveBreakpoint(width)].label;
}

export function countDefinedOverrides(value: unknown): number {
  if (!value || typeof value !== "object" || Array.isArray(value)) return 0;
  return Object.values(value as Record<string, unknown>).filter((item) => {
    if (item === undefined || item === null || item === "") return false;
    if (typeof item === "object" && !Array.isArray(item)) return countDefinedOverrides(item) > 0;
    return true;
  }).length;
}

export function clampViewportWidth(value: number): number {
  if (!Number.isFinite(value)) return 1280;
  return Math.min(1920, Math.max(320, Math.round(value)));
}


export type ResponsiveLayoutKind = "grid" | "flex" | "container" | "productGrid";

/** Create a small, allow-listed CSS declaration set for responsive child layouts. */
export function buildResponsiveLayoutRules(
  settings: object | undefined,
  kind: ResponsiveLayoutKind
): string {
  if (!settings || typeof settings !== "object") return "";

  const values = settings as Record<string, unknown>;
  const rules: string[] = [];
  const allowedDisplay = new Set(["block", "flex", "grid", "inline-flex", "inline-grid"]);
  const allowedDirections = new Set(["row", "row-reverse", "column", "column-reverse"]);
  const allowedWrap = new Set(["nowrap", "wrap", "wrap-reverse"]);
  const allowedAlignment = new Set(["start", "end", "center", "stretch", "baseline", "flex-start", "flex-end"]);
  const allowedJustification = new Set(["start", "end", "center", "flex-start", "flex-end", "space-between", "space-around", "space-evenly"]);

  const value = (key: string) => values[key];
  const addEnum = (key: string, cssName: string, allowed: Set<string>) => {
    const candidate = value(key);
    if (typeof candidate === "string" && allowed.has(candidate)) rules.push(`${cssName}:${candidate}`);
  };
  const addLength = (key: string, cssName = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)) => {
    const candidate = value(key);
    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      rules.push(`${cssName}:${Math.max(0, Math.min(1000, candidate))}px`);
    }
  };

  if (kind !== "grid" || value("display") !== undefined) addEnum("display", "display", allowedDisplay);
  addEnum("direction", "flex-direction", allowedDirections);
  addEnum("flexWrap", "flex-wrap", allowedWrap);
  addEnum("alignItems", "align-items", allowedAlignment);
  addEnum("justifyContent", "justify-content", allowedJustification);

  const columns = value("columns");
  const hasNumericColumns = typeof columns === "number" && Number.isFinite(columns);
  if (hasNumericColumns) {
    const count = Math.max(1, Math.min(12, Math.round(columns as number)));
    rules.push(`${kind === "productGrid" ? "--grid-columns" : "grid-template-columns"}:${kind === "productGrid" ? count : `repeat(${count},minmax(0,1fr))`}`);
  }

  const template = value("gridTemplateColumns");
  const hasTemplate = typeof template === "string" && template.length <= 120 && /^[a-zA-Z0-9_\s.,%()/-]+$/.test(template) && !/[;{}]/.test(template);
  if (hasTemplate) rules.push(`grid-template-columns:${(template as string).trim()}`);
  if ((kind === "grid" || kind === "container") && (hasNumericColumns || hasTemplate) && value("display") === undefined) {
    rules.push("display:grid");
  }

  addLength("gap");
  addLength("rowGap");
  addLength("columnGap");

  return rules.join(";");
}
