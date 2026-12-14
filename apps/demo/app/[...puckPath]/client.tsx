"use client";

import {
  AutoField,
  FieldLabel,
  Puck,
  Render,
  createUsePuck,
  outlinePlugin,
  blocksPlugin,
} from "@/core";
import { withDynamicConfig } from "@puckeditor/plugin-ai";
import type { Data } from "@/core/types";
import headingAnalyzer from "@/plugin-heading-analyzer/src/HeadingAnalyzer";
import config from "../../config";
import { useDemoData } from "../../lib/use-demo-data";
import { useAuthedAiPlugin } from "../../lib/use-authed-ai-plugin";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Blocks,
  CheckCircle2,
  ExternalLink,
  Eye,
  FolderOpen,
  Layers3,
  History,
  Settings2,
  Monitor,
  PanelLeft,
  PanelRight,
  PanelsTopLeft,
  Palette,
  Redo2,
  Smartphone,
  Tablet,
  Type,
  Undo2,
} from "lucide-react";
import { PuckSignInIdentity } from "@puckeditor/cloud-client";
import { createAuthPlugin } from "@puckeditor/plugin-auth";
import type { UserConfig, UserData } from "../../config/types";
import styles from "./client.module.css";
import { WidgetLibrary } from "../../components/editor/WidgetLibrary";
import { PropertiesInspector } from "../../components/editor/PropertiesInspector";

const authPlugin = createAuthPlugin();
const blocksPluginInstance = blocksPlugin();
const outlinePluginInstance = outlinePlugin();
const usePuck = createUsePuck<UserConfig>();

type StudioHeaderProps = {
  actions: ReactNode;
  path: string;
  saveState: string;
  pageTitle?: string;
  pageStatus: "draft" | "published";
  hasPublishedVersion: boolean;
  pageId: string;
  onPreview: (data: UserData) => void;
};

type ViewportWidth = number | "100%";

function StudioHeader({ actions, path, saveState, pageTitle, pageStatus, hasPublishedVersion, pageId, onPreview }: StudioHeaderProps) {
  const currentData = usePuck((state) => state.data);
  const dispatch = usePuck((state) => state.dispatch);
  const ui = usePuck((state) => state.appState.ui);
  const history = usePuck((state) => state.history);
  const leftSidebarVisible = ui.leftSideBarVisible;
  const rightSidebarVisible = ui.rightSideBarVisible;
  const previewMode = ui.previewMode;
  const currentWidth = ui.viewports.current.width;
  const pageLabel = pageTitle || (path && path !== "/" ? path.slice(1) : "Home page");

  const setViewport = (width: ViewportWidth) => {
    dispatch({
      type: "setUi",
      ui: (previous) => ({
        viewports: {
          ...previous.viewports,
          current: { ...previous.viewports.current, width, height: "auto" },
        },
      }),
    });
  };

  return (
    <header className={styles.topbar}>
      <div className={styles.brandArea}>
        <div className={styles.brandMark} aria-hidden="true"><PanelsTopLeft size={18} strokeWidth={2.1} /></div>
        <div className={styles.brandCopy}>
          <span className={styles.brandName}>VISUAL OS</span>
          <span className={styles.brandProduct}>SHOPIFY BUILDER</span>
        </div>
      </div>

      <div className={styles.pageContext}>
        <span className={styles.contextLabel}>STORE</span>
        <span className={styles.contextDivider}>/</span>
        <span className={styles.pageName} title={pageLabel}>{pageLabel}</span>
        <span className={`${styles.draftPill} ${pageStatus === "published" ? styles.publishedPill : ""}`}>{pageStatus === "published" ? "Published" : hasPublishedVersion ? "Live · draft changes" : "Draft"}</span>
      </div>

      <div className={styles.centerTools}>
        <div className={styles.historyGroup}>
          <button className={styles.iconButton} type="button" title="Undo (Ctrl+Z)" aria-label="Undo" disabled={!history.hasPast} onClick={() => history.back()}><Undo2 size={16} /></button>
          <button className={styles.iconButton} type="button" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" disabled={!history.hasFuture} onClick={() => history.forward()}><Redo2 size={16} /></button>
        </div>
        <span className={styles.toolbarDivider} />
        <div className={styles.viewportGroup} aria-label="Responsive preview">
          <button className={`${styles.viewportButton} ${currentWidth === 1280 ? styles.viewportActive : ""}`} type="button" title="Desktop preview" aria-label="Desktop preview" aria-pressed={currentWidth === 1280} onClick={() => setViewport(1280)}><Monitor size={16} /></button>
          <button className={`${styles.viewportButton} ${currentWidth === 768 ? styles.viewportActive : ""}`} type="button" title="Tablet preview" aria-label="Tablet preview" aria-pressed={currentWidth === 768} onClick={() => setViewport(768)}><Tablet size={16} /></button>
          <button className={`${styles.viewportButton} ${currentWidth === 390 || currentWidth === 360 ? styles.viewportActive : ""}`} type="button" title="Mobile preview" aria-label="Mobile preview" aria-pressed={currentWidth === 390 || currentWidth === 360} onClick={() => setViewport(390)}><Smartphone size={16} /></button>
        </div>
      </div>

      <div className={styles.toolbar}>
        <span className={styles.saveState} title="Page changes are saved to local storage and the local page store">
          <CheckCircle2 size={14} />
          <span>{saveState}</span>
        </span>
        <span className={styles.toolbarDivider} />
        <div className={styles.panelActions}>
          <button className={`${styles.iconButton} ${leftSidebarVisible ? styles.iconButtonActive : ""}`} type="button" title="Toggle widget panel" aria-label="Toggle widget panel" aria-pressed={leftSidebarVisible} onClick={() => dispatch({ type: "setUi", ui: { leftSideBarVisible: !leftSidebarVisible } })}><PanelLeft size={17} /></button>
          <button className={`${styles.iconButton} ${rightSidebarVisible ? styles.iconButtonActive : ""}`} type="button" title="Toggle inspector" aria-label="Toggle inspector" aria-pressed={rightSidebarVisible} onClick={() => dispatch({ type: "setUi", ui: { rightSideBarVisible: !rightSidebarVisible } })}><PanelRight size={17} /></button>
        </div>
        <a className={styles.secondaryButton} href="/pages" title="Manage pages"><FolderOpen size={14} /><span>Pages</span></a>
        <a className={styles.secondaryButton} href="/design-system" title="Global design system"><Palette size={14} /><span>Design system</span></a>
        <button className={styles.secondaryButton} type="button" title="Create a shareable preview of the current draft" onClick={() => onPreview(currentData as UserData)}><ExternalLink size={14} /><span>Preview</span></button>
        <a className={styles.secondaryButton} href={`/pages/${pageId}/history`} title="Version history"><History size={14} /><span>History</span></a>
        <a className={styles.secondaryButton} href={`/pages/${pageId}/seo`} title="SEO settings"><Settings2 size={14} /><span>SEO</span></a>
        <button className={`${styles.secondaryButton} ${previewMode === "interactive" ? styles.secondaryButtonActive : ""}`} type="button" title="Toggle interactive preview" onClick={() => dispatch({ type: "setUi", ui: { previewMode: previewMode === "edit" ? "interactive" : "edit" } })}>
          {previewMode === "edit" ? <Eye size={14} /> : <Blocks size={14} />}
          <span>{previewMode === "edit" ? "Preview mode" : "Editing"}</span>
        </button>
        <div className={styles.publishActions}>{actions}</div>
      </div>
    </header>
  );
}

function getPageId(path: string): string {
  const value = path.replace(/^\/+|\/+$/g, "").replace(/\//g, "-");
  const slug = value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "home";
}

export function Client({
  path,
  isEdit,
  identity,
  savedData,
  savedPageTitle,
  savedPageStatus,
  hasPublishedVersion = false,
}: {
  path: string;
  isEdit: boolean;
  identity: PuckSignInIdentity | null;
  savedData?: Partial<UserData> | null;
  savedPageTitle?: string;
  savedPageStatus?: "draft" | "published";
  hasPublishedVersion?: boolean;
}) {
  const { aiPlugin, ui } = useAuthedAiPlugin(identity);
  const metadata = useMemo(() => ({ example: "Hello, world" }), []);
  const { data, resolvedData, key } = useDemoData({ path, isEdit, metadata, savedData });
  const [isClient, setIsClient] = useState(false);
  const [saveState, setSaveState] = useState("Saved");
  const [pageStatus, setPageStatus] = useState<"draft" | "published">(savedPageStatus || "draft");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const pageId = useMemo(() => getPageId(path), [path]);

  const dynamicConfig = useMemo(() => withDynamicConfig(config, data as Data), [data]);

  useEffect(() => setIsClient(true), []);
  useEffect(() => () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
  }, []);

  const persistPage = useCallback((nextData: UserData, status: "draft" | "published" = "draft") => {
    const title = savedPageTitle || (path === "/" ? "Home page" : path.slice(1).replace(/-/g, " "));
    const request = saveQueue.current.catch(() => undefined).then(async () => {
      const response = await fetch(`/api/pages/${pageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, data: nextData, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save page.");
    });
    saveQueue.current = request.then(() => undefined, () => undefined);
    return request;
  }, [pageId, path, savedPageTitle]);

  const handleChange = useCallback((nextData: UserData) => {
    setPageStatus("draft");
    try {
      localStorage.setItem(key, JSON.stringify(nextData));
      setSaveState("Saving…");
    } catch (error) {
      console.error("Local draft save failed:", error);
      setSaveState("Local save failed");
    }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void persistPage(nextData, "draft")
        .then(() => setSaveState("Saved"))
        .catch((error) => {
          console.error("Page autosave failed:", error);
          setSaveState("Local draft only");
        });
    }, 850);
  }, [key, persistPage]);

  const handlePublish = useCallback(async (nextData: UserData) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    localStorage.setItem(key, JSON.stringify(nextData));
    setSaveState("Publishing…");
    try {
      const title = savedPageTitle || (path === "/" ? "Home page" : path.slice(1).replace(/-/g, " "));
      const response = await fetch(`/api/pages/${pageId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, data: nextData }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to publish page.");
      setPageStatus("published");
      setSaveState("Published");
    } catch (error) {
      console.error("Publishing failed:", error);
      setSaveState("Publish failed");
      throw error;
    }
  }, [key, pageId, path, savedPageTitle]);

  const handleCreatePreview = useCallback(async (nextData: UserData) => {
    try {
      const previewWindow = window.open("about:blank", "_blank");
      const response = await fetch(`/api/pages/${pageId}/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: nextData }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to create preview link.");
      if (previewWindow) previewWindow.location.href = result.url;
      else throw new Error("Your browser blocked the preview tab. Allow pop-ups and try again.");
    } catch (error) {
      console.error("Create preview failed:", error);
      setSaveState("Preview failed");
    }
  }, [pageId]);

  if (!isClient) return null;

  const params = new URL(window.location.href).searchParams;
  const requestedDndBehavior = params.get("dndBehavior");
  const dndBehavior = requestedDndBehavior === "auto" || requestedDndBehavior === "fluid" || requestedDndBehavior === "static" ? requestedDndBehavior : undefined;

  if (isEdit) {
    return (
      <div className={styles.editorRoot}>
        <Puck
          _experimentalFullScreenCanvas
          height="100%"
          config={dynamicConfig}
          data={data}
          ui={ui}
          onChange={handleChange}
          onPublish={handlePublish}
          plugins={[blocksPluginInstance, outlinePluginInstance, aiPlugin, ...(identity ? [authPlugin] : []), headingAnalyzer]}
          headerTitle="Shopify Visual OS"
          headerPath={path}
          iframe={{ enabled: params.get("disableIframe") === "true" ? false : true }}
          dnd={{ behavior: dndBehavior, enableDragHandle: true }}
          fieldTransforms={{ userField: ({ value }) => value }}
          _experimentalVirtualization
          overrides={{
            header: ({ actions }) => <StudioHeader actions={actions} path={path} saveState={saveState} pageTitle={savedPageTitle} pageStatus={pageStatus} hasPublishedVersion={hasPublishedVersion} pageId={pageId} onPreview={handleCreatePreview} />,
            fieldTypes: {
              userField: ({ readOnly, field, name, value, onChange }) => (
                <FieldLabel label={field.label || name} readOnly={readOnly} icon={<Type size={16} />}>
                  <AutoField field={{ type: "text" }} onChange={onChange} value={value} />
                </FieldLabel>
              ),
            },
            headerActions: ({ children }) => <>{children}</>,
            drawer: () => <WidgetLibrary />,
            fields: (props) => <PropertiesInspector {...props} />,
          }}
          metadata={metadata}
        />
      </div>
    );
  }

  if (data.content) return <Render config={dynamicConfig} data={resolvedData} metadata={metadata} />;

  return (
    <div className={styles.notFound}>
      <div className={styles.notFoundCard}>
        <div className={styles.notFoundIcon}><Layers3 size={22} /></div>
        <h1>Page not found</h1>
        <p>This page does not exist in the current page store.</p>
        <a href="/pages">Open page manager</a>
      </div>
    </div>
  );
}

export default Client;
