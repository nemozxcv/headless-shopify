export type DesignSystem = {
  version: 1;
  brand: {
    name: string;
    tagline: string;
  };
  colors: {
    primary: string;
    primaryHover: string;
    secondary: string;
    accent: string;
    text: string;
    textMuted: string;
    background: string;
    surface: string;
    border: string;
    success: string;
    warning: string;
    danger: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    monoFont: string;
    baseSize: number;
    bodyLineHeight: number;
    headingWeight: number;
    bodyWeight: number;
    letterSpacing: string;
  };
  buttons: {
    primaryBackground: string;
    primaryText: string;
    primaryBorder: string;
    primaryRadius: string;
    primaryPaddingX: string;
    primaryPaddingY: string;
    primaryWeight: number;
    secondaryBackground: string;
    secondaryText: string;
    secondaryBorder: string;
    secondaryRadius: string;
    secondaryPaddingX: string;
    secondaryPaddingY: string;
    secondaryWeight: number;
  };
  tokens: {
    spacingXs: string;
    spacingSm: string;
    spacingMd: string;
    spacingLg: string;
    spacingXl: string;
    spacing2xl: string;
    radiusSm: string;
    radiusMd: string;
    radiusLg: string;
    radiusFull: string;
    shadowSm: string;
    shadowMd: string;
    shadowLg: string;
    containerWidth: string;
  };
  updatedAt?: string;
};

export const DEFAULT_DESIGN_SYSTEM: DesignSystem = {
  version: 1,
  brand: {
    name: "Nemo Storefront",
    tagline: "A considered shopping experience",
  },
  colors: {
    primary: "#6257E8",
    primaryHover: "#5146D5",
    secondary: "#151827",
    accent: "#F4A340",
    text: "#171923",
    textMuted: "#667085",
    background: "#FFFFFF",
    surface: "#F7F8FA",
    border: "#E4E7EC",
    success: "#12B76A",
    warning: "#F79009",
    danger: "#F04438",
  },
  typography: {
    headingFont: '"Inter", ui-sans-serif, system-ui, sans-serif',
    bodyFont: '"Inter", ui-sans-serif, system-ui, sans-serif',
    monoFont: '"SFMono-Regular", Consolas, monospace',
    baseSize: 16,
    bodyLineHeight: 1.55,
    headingWeight: 650,
    bodyWeight: 400,
    letterSpacing: "-0.02em",
  },
  buttons: {
    primaryBackground: "var(--vos-color-primary)",
    primaryText: "#FFFFFF",
    primaryBorder: "var(--vos-color-primary)",
    primaryRadius: "10px",
    primaryPaddingX: "18px",
    primaryPaddingY: "11px",
    primaryWeight: 600,
    secondaryBackground: "transparent",
    secondaryText: "var(--vos-color-text)",
    secondaryBorder: "var(--vos-color-border)",
    secondaryRadius: "10px",
    secondaryPaddingX: "18px",
    secondaryPaddingY: "11px",
    secondaryWeight: 600,
  },
  tokens: {
    spacingXs: "4px",
    spacingSm: "8px",
    spacingMd: "16px",
    spacingLg: "24px",
    spacingXl: "32px",
    spacing2xl: "48px",
    radiusSm: "6px",
    radiusMd: "10px",
    radiusLg: "16px",
    radiusFull: "999px",
    shadowSm: "0 1px 2px rgba(16, 24, 40, .06)",
    shadowMd: "0 8px 24px rgba(16, 24, 40, .08)",
    shadowLg: "0 18px 48px rgba(16, 24, 40, .14)",
    containerWidth: "1200px",
  },
};

function safeCssValue(value: unknown, fallback: string, maxLength = 180): string {
  if (typeof value !== "string" && typeof value !== "number") return fallback;
  const text = String(value).trim();
  if (!text || text.length > maxLength) return fallback;
  if (/[;{}<>\\`\n\r]/.test(text)) return fallback;
  if (/expression\s*\(|javascript\s*:|url\s*\(/i.test(text)) return fallback;
  if (!/^[a-zA-Z0-9#(),.%\s_!+'"*/-]+$/.test(text)) return fallback;
  return text;
}

function boundedNumber(value: unknown, fallback: number, min: number, max: number): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function safeBrandText(value: unknown, fallback: string): string {
  return typeof value === "string" ? value.trim().slice(0, 80) || fallback : fallback;
}

export function normalizeDesignSystem(input: unknown): DesignSystem {
  const source = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const brand = source.brand && typeof source.brand === "object" ? source.brand as Record<string, unknown> : {};
  const colors = source.colors && typeof source.colors === "object" ? source.colors as Record<string, unknown> : {};
  const typography = source.typography && typeof source.typography === "object" ? source.typography as Record<string, unknown> : {};
  const buttons = source.buttons && typeof source.buttons === "object" ? source.buttons as Record<string, unknown> : {};
  const tokens = source.tokens && typeof source.tokens === "object" ? source.tokens as Record<string, unknown> : {};
  const defaults = DEFAULT_DESIGN_SYSTEM;

  const normalized: DesignSystem = {
    version: 1,
    brand: {
      name: safeBrandText(brand.name, defaults.brand.name),
      tagline: safeBrandText(brand.tagline, defaults.brand.tagline),
    },
    colors: {
      primary: safeCssValue(colors.primary, defaults.colors.primary),
      primaryHover: safeCssValue(colors.primaryHover, defaults.colors.primaryHover),
      secondary: safeCssValue(colors.secondary, defaults.colors.secondary),
      accent: safeCssValue(colors.accent, defaults.colors.accent),
      text: safeCssValue(colors.text, defaults.colors.text),
      textMuted: safeCssValue(colors.textMuted, defaults.colors.textMuted),
      background: safeCssValue(colors.background, defaults.colors.background),
      surface: safeCssValue(colors.surface, defaults.colors.surface),
      border: safeCssValue(colors.border, defaults.colors.border),
      success: safeCssValue(colors.success, defaults.colors.success),
      warning: safeCssValue(colors.warning, defaults.colors.warning),
      danger: safeCssValue(colors.danger, defaults.colors.danger),
    },
    typography: {
      headingFont: safeCssValue(typography.headingFont, defaults.typography.headingFont),
      bodyFont: safeCssValue(typography.bodyFont, defaults.typography.bodyFont),
      monoFont: safeCssValue(typography.monoFont, defaults.typography.monoFont),
      baseSize: boundedNumber(typography.baseSize, defaults.typography.baseSize, 10, 24),
      bodyLineHeight: boundedNumber(typography.bodyLineHeight, defaults.typography.bodyLineHeight, 1, 2.5),
      headingWeight: boundedNumber(typography.headingWeight, defaults.typography.headingWeight, 100, 900),
      bodyWeight: boundedNumber(typography.bodyWeight, defaults.typography.bodyWeight, 100, 900),
      letterSpacing: safeCssValue(typography.letterSpacing, defaults.typography.letterSpacing),
    },
    buttons: {
      primaryBackground: safeCssValue(buttons.primaryBackground, defaults.buttons.primaryBackground),
      primaryText: safeCssValue(buttons.primaryText, defaults.buttons.primaryText),
      primaryBorder: safeCssValue(buttons.primaryBorder, defaults.buttons.primaryBorder),
      primaryRadius: safeCssValue(buttons.primaryRadius, defaults.buttons.primaryRadius),
      primaryPaddingX: safeCssValue(buttons.primaryPaddingX, defaults.buttons.primaryPaddingX),
      primaryPaddingY: safeCssValue(buttons.primaryPaddingY, defaults.buttons.primaryPaddingY),
      primaryWeight: boundedNumber(buttons.primaryWeight, defaults.buttons.primaryWeight, 100, 900),
      secondaryBackground: safeCssValue(buttons.secondaryBackground, defaults.buttons.secondaryBackground),
      secondaryText: safeCssValue(buttons.secondaryText, defaults.buttons.secondaryText),
      secondaryBorder: safeCssValue(buttons.secondaryBorder, defaults.buttons.secondaryBorder),
      secondaryRadius: safeCssValue(buttons.secondaryRadius, defaults.buttons.secondaryRadius),
      secondaryPaddingX: safeCssValue(buttons.secondaryPaddingX, defaults.buttons.secondaryPaddingX),
      secondaryPaddingY: safeCssValue(buttons.secondaryPaddingY, defaults.buttons.secondaryPaddingY),
      secondaryWeight: boundedNumber(buttons.secondaryWeight, defaults.buttons.secondaryWeight, 100, 900),
    },
    tokens: {
      spacingXs: safeCssValue(tokens.spacingXs, defaults.tokens.spacingXs),
      spacingSm: safeCssValue(tokens.spacingSm, defaults.tokens.spacingSm),
      spacingMd: safeCssValue(tokens.spacingMd, defaults.tokens.spacingMd),
      spacingLg: safeCssValue(tokens.spacingLg, defaults.tokens.spacingLg),
      spacingXl: safeCssValue(tokens.spacingXl, defaults.tokens.spacingXl),
      spacing2xl: safeCssValue(tokens.spacing2xl, defaults.tokens.spacing2xl),
      radiusSm: safeCssValue(tokens.radiusSm, defaults.tokens.radiusSm),
      radiusMd: safeCssValue(tokens.radiusMd, defaults.tokens.radiusMd),
      radiusLg: safeCssValue(tokens.radiusLg, defaults.tokens.radiusLg),
      radiusFull: safeCssValue(tokens.radiusFull, defaults.tokens.radiusFull),
      shadowSm: safeCssValue(tokens.shadowSm, defaults.tokens.shadowSm),
      shadowMd: safeCssValue(tokens.shadowMd, defaults.tokens.shadowMd),
      shadowLg: safeCssValue(tokens.shadowLg, defaults.tokens.shadowLg),
      containerWidth: safeCssValue(tokens.containerWidth, defaults.tokens.containerWidth),
    },
    updatedAt: typeof source.updatedAt === "string" ? source.updatedAt : undefined,
  };

  return normalized;
}

export function designSystemCssVariables(system: DesignSystem): Record<string, string> {
  return {
    "--vos-color-primary": system.colors.primary,
    "--vos-color-primary-hover": system.colors.primaryHover,
    "--vos-color-secondary": system.colors.secondary,
    "--vos-color-accent": system.colors.accent,
    "--vos-color-text": system.colors.text,
    "--vos-color-text-muted": system.colors.textMuted,
    "--vos-color-background": system.colors.background,
    "--vos-color-surface": system.colors.surface,
    "--vos-color-border": system.colors.border,
    "--vos-color-success": system.colors.success,
    "--vos-color-warning": system.colors.warning,
    "--vos-color-danger": system.colors.danger,
    "--vos-font-heading": system.typography.headingFont,
    "--vos-font-body": system.typography.bodyFont,
    "--vos-font-mono": system.typography.monoFont,
    "--vos-font-size-base": `${system.typography.baseSize}px`,
    "--vos-body-line-height": String(system.typography.bodyLineHeight),
    "--vos-heading-weight": String(system.typography.headingWeight),
    "--vos-body-weight": String(system.typography.bodyWeight),
    "--vos-letter-spacing": system.typography.letterSpacing,
    "--vos-button-primary-bg": system.buttons.primaryBackground,
    "--vos-button-primary-text": system.buttons.primaryText,
    "--vos-button-primary-border": system.buttons.primaryBorder,
    "--vos-button-primary-radius": system.buttons.primaryRadius,
    "--vos-button-primary-padding-x": system.buttons.primaryPaddingX,
    "--vos-button-primary-padding-y": system.buttons.primaryPaddingY,
    "--vos-button-primary-weight": String(system.buttons.primaryWeight),
    "--vos-button-secondary-bg": system.buttons.secondaryBackground,
    "--vos-button-secondary-text": system.buttons.secondaryText,
    "--vos-button-secondary-border": system.buttons.secondaryBorder,
    "--vos-button-secondary-radius": system.buttons.secondaryRadius,
    "--vos-button-secondary-padding-x": system.buttons.secondaryPaddingX,
    "--vos-button-secondary-padding-y": system.buttons.secondaryPaddingY,
    "--vos-button-secondary-weight": String(system.buttons.secondaryWeight),
    "--vos-space-xs": system.tokens.spacingXs,
    "--vos-space-sm": system.tokens.spacingSm,
    "--vos-space-md": system.tokens.spacingMd,
    "--vos-space-lg": system.tokens.spacingLg,
    "--vos-space-xl": system.tokens.spacingXl,
    "--vos-space-2xl": system.tokens.spacing2xl,
    "--vos-radius-sm": system.tokens.radiusSm,
    "--vos-radius-md": system.tokens.radiusMd,
    "--vos-radius-lg": system.tokens.radiusLg,
    "--vos-radius-full": system.tokens.radiusFull,
    "--vos-shadow-sm": system.tokens.shadowSm,
    "--vos-shadow-md": system.tokens.shadowMd,
    "--vos-shadow-lg": system.tokens.shadowLg,
    "--vos-container-width": system.tokens.containerWidth,
  };
}

export function designSystemCss(system: DesignSystem): string {
  const variables = Object.entries(designSystemCssVariables(system))
    .map(([key, value]) => `${key}:${value}`)
    .join(";");

  return `:root{${variables}}\n.vos-theme-heading{font-family:var(--vos-font-heading);font-weight:var(--vos-heading-weight);letter-spacing:var(--vos-letter-spacing)}\n.vos-theme-body{font-family:var(--vos-font-body);font-size:var(--vos-font-size-base);font-weight:var(--vos-body-weight);line-height:var(--vos-body-line-height)}\n.vos-theme-mono{font-family:var(--vos-font-mono)}\n.vos-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid transparent;text-decoration:none;font:inherit;cursor:pointer;transition:background-color .18s ease,border-color .18s ease,color .18s ease,transform .18s ease}\n.vos-button--primary{background:var(--vos-button-primary-bg);color:var(--vos-button-primary-text);border-color:var(--vos-button-primary-border);border-radius:var(--vos-button-primary-radius);padding:var(--vos-button-primary-padding-y) var(--vos-button-primary-padding-x);font-weight:var(--vos-button-primary-weight)}\n.vos-button--secondary{background:var(--vos-button-secondary-bg);color:var(--vos-button-secondary-text);border-color:var(--vos-button-secondary-border);border-radius:var(--vos-button-secondary-radius);padding:var(--vos-button-secondary-padding-y) var(--vos-button-secondary-padding-x);font-weight:var(--vos-button-secondary-weight)}\n.vos-button--primary:hover{background:var(--vos-color-primary-hover)}\n.vos-button:focus-visible{outline:3px solid color-mix(in srgb,var(--vos-color-primary) 35%,transparent);outline-offset:2px}`;
}
