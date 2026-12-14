"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  SlidersHorizontal,
  Layers3,
  Database,
  Palette,
  Settings2,
  FileText,
  Search,
  LoaderCircle,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import { createUsePuck } from "@/core";
import type { UserConfig } from "../../config/types";
import styles from "./editor-panels.module.css";
import { countDefinedOverrides, getResponsiveBreakpoint, getResponsiveBreakpointLabel, RESPONSIVE_BREAKPOINTS } from "../../lib/responsive";

const usePuck = createUsePuck<UserConfig>();

type InspectorTab = "content" | "data" | "layout" | "style" | "responsive" | "advanced";
type InspectorFieldMap = Partial<Record<string, ReactNode>>;

type PropertiesInspectorProps = {
  children?: ReactNode;
  fields?: InspectorFieldMap;
  isLoading?: boolean;
  itemSelector?: unknown;
};

const tabDefinitions: Array<{ id: InspectorTab; label: string; icon: typeof FileText }> = [
  { id: "content", label: "Content", icon: FileText },
  { id: "data", label: "Data", icon: Database },
  { id: "layout", label: "Layout", icon: Layers3 },
  { id: "style", label: "Style", icon: Palette },
  { id: "responsive", label: "Responsive", icon: Smartphone },
  { id: "advanced", label: "Advanced", icon: Settings2 },
];

const dataKeys = new Set(["source", "storeDomain", "collectionHandle", "productLimit", "productId", "collectionId", "dataSource", "dynamicSource"]);
const layoutKeys = new Set(["layout", "display", "direction", "justifyContent", "alignItems", "gap", "columns", "flexWrap", "spanCol", "spanRow", "grow", "width", "height"]);
const styleKeys = new Set(["design", "style", "background", "backgroundColor", "color", "fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "border", "borderRadius", "borderColor", "boxShadow", "opacity"]);
const responsiveKeys = new Set(["responsive", "hideOnDesktop", "hideOnTablet", "hideOnMobile"]);
const advancedKeys = new Set(["id", "className", "customCss", "customAttributes", "htmlAttributes", "ariaLabel", "visibility", "zIndex", "position", "overflow"]);

function classifyField(name: string): InspectorTab {
  const key = name.trim();
  if (responsiveKeys.has(key) || /^(responsive|hideOn)/i.test(key)) return "responsive";
  if (dataKeys.has(key) || /^(shopify|product|collection|dynamic)/i.test(key)) return "data";
  if (advancedKeys.has(key) || /^(custom|aria|data-)/i.test(key)) return "advanced";
  if (styleKeys.has(key)) return "style";
  if (layoutKeys.has(key)) return "layout";
  return "content";
}

function formatType(value: string): string {
  return value.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ");
}

export function PropertiesInspector({ children, fields = {}, isLoading = false }: PropertiesInspectorProps) {
  const selectedItem = usePuck((state) => state.selectedItem);
  const currentViewportWidth = usePuck((state) => state.appState.ui.viewports.current.width);
  const [activeTab, setActiveTab] = useState<InspectorTab>("content");
  const [query, setQuery] = useState("");

  const selectedType = selectedItem?.type ? String(selectedItem.type) : "Page";
  const selectedId = selectedItem?.props?.id ? String(selectedItem.props.id) : "page-root";
  const viewportLabel = getResponsiveBreakpointLabel(currentViewportWidth as number | "100%");
  const currentBreakpoint = getResponsiveBreakpoint(currentViewportWidth as number | "100%");
  const selectedProps = (selectedItem as unknown as { props?: Record<string, unknown> } | null)?.props || {};
  const responsiveProps = (selectedProps.responsive && typeof selectedProps.responsive === "object"
    ? selectedProps.responsive
    : {}) as Record<string, unknown>;
  const legacyDesign = (selectedProps.design && typeof selectedProps.design === "object"
    ? selectedProps.design
    : {}) as Record<string, unknown>;
  const tabletOverrideCount = countDefinedOverrides(responsiveProps.tablet ?? legacyDesign.tablet);
  const mobileOverrideCount = countDefinedOverrides(responsiveProps.mobile ?? legacyDesign.mobile);

  const groupedFields = useMemo(() => {
    const result: Record<InspectorTab, Array<[string, ReactNode]>> = {
      content: [], data: [], layout: [], style: [], responsive: [], advanced: [],
    };

    Object.entries(fields).forEach(([name, node]) => {
      if (node === null || typeof node === "undefined") return;
      result[classifyField(name)].push([name, node]);
    });

    return result;
  }, [fields]);

  const visibleTabs = tabDefinitions.filter((tab) => groupedFields[tab.id].length > 0);
  const activeFields = groupedFields[activeTab];
  const filteredFields = activeFields.filter(([name]) => name.toLowerCase().includes(query.toLowerCase()));
  const fieldCount = Object.values(groupedFields).reduce((sum, list) => sum + list.length, 0);

  useEffect(() => {
    setActiveTab("content");
    setQuery("");
  }, [selectedType, selectedId]);

  useEffect(() => {
    if (visibleTabs.length && !visibleTabs.some((tab) => tab.id === activeTab)) {
      setActiveTab(visibleTabs[0].id);
    }
  }, [activeTab, visibleTabs]);

  const title = selectedType === "Page" ? "Page settings" : formatType(selectedType);
  const subtitle = selectedType === "Page" ? "Configure the current page" : "Selected element properties";

  return (
    <aside className={styles.inspector}>
      <div className={styles.inspectorHeader}>
        <div className={styles.inspectorTitleRow}>
          <div className={styles.inspectorIcon}><SlidersHorizontal size={16} /></div>
          <div className={styles.inspectorHeadingText}>
            <span className={styles.panelEyebrow}>INSPECTOR</span>
            <h2>{title}</h2>
          </div>
        </div>
        <p>{subtitle}</p>
        {selectedType !== "Page" && (
          <div className={styles.selectedElementMeta}>
            <span className={styles.typeBadge}>{selectedType}</span>
            <span className={styles.fieldCount}>{fieldCount} properties</span>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className={styles.inspectorMessage}><LoaderCircle className={styles.spin} size={18} /> Loading properties…</div>
      ) : fieldCount > 0 ? (
        <>
          <label className={styles.inspectorSearch}>
            <Search size={14} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a setting" />
          </label>

          <div className={styles.inspectorTabs} role="tablist" aria-label="Property groups">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`${styles.inspectorTab} ${activeTab === tab.id ? styles.inspectorTabActive : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                  title={tab.label}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                  <small>{groupedFields[tab.id].length}</small>
                </button>
              );
            })}
          </div>

          {activeTab === "style" && (
            <div className={styles.inspectorViewportNote}>
              <Monitor size={13} />
              <span>Base styles are inherited by tablet and mobile unless a breakpoint override is set in Responsive.</span>
            </div>
          )}

          {activeTab === "responsive" && (
            <div className={styles.responsiveOverview}>
              <div className={styles.responsiveCurrent}>
                <span className={styles.responsiveCurrentIcon}>
                  {currentBreakpoint === "mobile" ? <Smartphone size={15} /> : currentBreakpoint === "tablet" ? <Tablet size={15} /> : <Monitor size={15} />}
                </span>
                <span><small>PREVIEWING</small><strong>{viewportLabel}</strong></span>
                <span className={styles.responsiveWidth}>{typeof currentViewportWidth === "number" ? `${currentViewportWidth}px` : "Fluid"}</span>
              </div>
              <div className={styles.responsiveBreakpoints}>
                <span><strong>Desktop</strong><small>≥ {RESPONSIVE_BREAKPOINTS.desktop.min}px</small></span>
                <span><strong>Tablet</strong><small>{RESPONSIVE_BREAKPOINTS.tablet.min}–{RESPONSIVE_BREAKPOINTS.tablet.max}px · {tabletOverrideCount} overrides</small></span>
                <span><strong>Mobile</strong><small>≤ {RESPONSIVE_BREAKPOINTS.mobile.max}px · {mobileOverrideCount} overrides</small></span>
              </div>
              <p>Unspecified values inherit from the larger breakpoint. Set only the properties that need to change on this device.</p>
            </div>
          )}

          <div className={styles.inspectorFields}>
            {filteredFields.length ? filteredFields.map(([name, node]) => (
              <section className={styles.inspectorField} key={name} data-inspector-field={name}>
                {node}
              </section>
            )) : (
              <div className={styles.inspectorMessage}>No matching settings in this section.</div>
            )}
          </div>
        </>
      ) : (
        <div className={styles.inspectorEmpty}>
          <div className={styles.inspectorEmptyIcon}><Layers3 size={20} /></div>
          <strong>{selectedType === "Page" ? "Page-level settings" : "No editable properties"}</strong>
          <p>{selectedType === "Page" ? "Select an element on the canvas to edit its content, layout and style." : "This element does not expose additional settings."}</p>
          {children ? <div className={styles.inspectorFallback}>{children}</div> : null}
        </div>
      )}
    </aside>
  );
}
