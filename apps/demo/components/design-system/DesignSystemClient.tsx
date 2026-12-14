"use client";

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from "react";
import {
  ArrowLeft, Check, CheckCircle2, ChevronRight, Download, Eye, LoaderCircle,
  Palette, RotateCcw, Save, Type, Layers3, MousePointer2, Sparkles,
} from "lucide-react";
import {
  DEFAULT_DESIGN_SYSTEM,
  designSystemCssVariables,
  normalizeDesignSystem,
  type DesignSystem,
} from "../../lib/design-system";
import styles from "./design-system.module.css";

type TabId = "brand" | "colors" | "typography" | "buttons" | "tokens";

const tabs: Array<{ id: TabId; label: string; icon: typeof Palette; description: string }> = [
  { id: "brand", label: "Brand", icon: Sparkles, description: "Store identity and brand information" },
  { id: "colors", label: "Colors", icon: Palette, description: "Your global color palette" },
  { id: "typography", label: "Typography", icon: Type, description: "Fonts and type hierarchy" },
  { id: "buttons", label: "Buttons", icon: MousePointer2, description: "Reusable button styles" },
  { id: "tokens", label: "Tokens", icon: Layers3, description: "Spacing, radii, shadows and layout" },
];

const colorLabels: Array<[keyof DesignSystem["colors"], string, string]> = [
  ["primary", "Primary", "Main brand and action color"],
  ["primaryHover", "Primary hover", "Interactive hover state"],
  ["secondary", "Secondary", "Supporting brand color"],
  ["accent", "Accent", "Highlights and emphasis"],
  ["text", "Text", "Primary text color"],
  ["textMuted", "Muted text", "Secondary text and hints"],
  ["background", "Background", "Main page background"],
  ["surface", "Surface", "Cards, panels and subtle surfaces"],
  ["border", "Border", "Dividers and outlines"],
  ["success", "Success", "Positive states"],
  ["warning", "Warning", "Caution states"],
  ["danger", "Danger", "Errors and destructive actions"],
];

const fontPresets = [
  { label: "Inter", value: '"Inter", ui-sans-serif, system-ui, sans-serif' },
  { label: "Manrope", value: '"Manrope", ui-sans-serif, system-ui, sans-serif' },
  { label: "DM Sans", value: '"DM Sans", ui-sans-serif, system-ui, sans-serif' },
  { label: "Plus Jakarta Sans", value: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif' },
  { label: "Sora", value: '"Sora", ui-sans-serif, system-ui, sans-serif' },
  { label: "System UI", value: "ui-sans-serif, system-ui, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
];

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className={styles.field}><span className={styles.fieldLabel}>{label}</span>{children}{hint ? <span className={styles.fieldHint}>{hint}</span> : null}</label>;
}

function TextInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <input className={styles.textInput} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />;
}

function ColorInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const validHex = /^#[0-9a-f]{6}$/i.test(value) ? value : "#ffffff";
  return (
    <div className={styles.colorInput}>
      <input type="color" value={validHex} onChange={(event) => onChange(event.target.value)} aria-label="Choose color" />
      <input className={styles.colorText} value={value} onChange={(event) => onChange(event.target.value)} aria-label="Color value" spellCheck={false} />
    </div>
  );
}

function NumberInput({ value, onChange, min, max, step = 1, suffix }: { value: number; onChange: (value: number) => void; min: number; max: number; step?: number; suffix?: string }) {
  return <div className={styles.numberInput}><input type="number" value={value} min={min} max={max} step={step} onChange={(event) => onChange(Number(event.target.value))} /><span>{suffix}</span></div>;
}

export function DesignSystemClient() {
  const [draft, setDraft] = useState<DesignSystem>(DEFAULT_DESIGN_SYSTEM);
  const [activeTab, setActiveTab] = useState<TabId>("brand");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("Loading design system…");
  const [error, setError] = useState("");

  const applyPreview = useCallback((system: DesignSystem) => {
    if (typeof document === "undefined") return;
    const variables = designSystemCssVariables(system);
    Object.entries(variables).forEach(([name, value]) => document.documentElement.style.setProperty(name, value));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/design-system", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load design settings.");
      const next = normalizeDesignSystem(result.designSystem);
      setDraft(next);
      applyPreview(next);
      setStatus(next.updatedAt ? `Last saved ${new Date(next.updatedAt).toLocaleString()}` : "Using default brand settings");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load design settings.");
      setStatus("Could not load settings");
    } finally {
      setLoading(false);
    }
  }, [applyPreview]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (!loading) applyPreview(draft); }, [draft, loading, applyPreview]);

  const updateSection = useCallback(<K extends "brand" | "colors" | "typography" | "buttons" | "tokens",>(section: K, key: keyof DesignSystem[K], value: DesignSystem[K][keyof DesignSystem[K]]) => {
    setDraft((current) => ({
      ...current,
      [section]: { ...current[section], [key]: value },
    }) as DesignSystem);
  }, []);

  const save = async () => {
    setSaving(true);
    setError("");
    setStatus("Saving changes…");
    try {
      const response = await fetch("/api/design-system", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ designSystem: draft }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save design settings.");
      const next = normalizeDesignSystem(result.designSystem);
      setDraft(next);
      applyPreview(next);
      setStatus(`Saved ${new Date(next.updatedAt || Date.now()).toLocaleTimeString()}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save design settings.");
      setStatus("Save failed");
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    if (!window.confirm("Reset all global design settings to the default Visual OS theme?")) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/design-system", { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to reset design settings.");
      const next = normalizeDesignSystem(result.designSystem);
      setDraft(next);
      applyPreview(next);
      setStatus("Default design system restored");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to reset settings.");
    } finally {
      setSaving(false);
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "shopify-visual-os-design-system.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const normalized = normalizeDesignSystem(parsed);
      setDraft(normalized);
      applyPreview(normalized);
      setStatus("Imported locally — save to persist these settings");
      setError("");
    } catch {
      setError("This file is not a valid Visual OS design-system JSON file.");
    } finally {
      event.target.value = "";
    }
  };

  const tabDescription = useMemo(() => tabs.find((tab) => tab.id === activeTab)?.description || "", [activeTab]);

  return (
    <main className={styles.shell}>
      <header className={styles.topbar}>
        <a href="/edit" className={styles.backLink}><ArrowLeft size={16} /> Back to editor</a>
        <div className={styles.topbarCenter}><span className={styles.brandMark}><Palette size={17} /></span><span>GLOBAL DESIGN SYSTEM</span></div>
        <div className={styles.topbarActions}>
          <span className={styles.saveState}><CheckCircle2 size={14} />{status}</span>
          <button type="button" className={styles.ghostButton} onClick={exportJson}><Download size={14} /> Export</button>
          <label className={styles.ghostButton}>Import<input type="file" accept="application/json,.json" onChange={importJson} hidden /></label>
          <button type="button" className={styles.primaryButton} onClick={() => void save()} disabled={saving || loading}><Save size={14} />{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </header>

      <div className={styles.pageBody}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarIntro}><span className={styles.eyebrow}>DESIGN FOUNDATION</span><h1>Design system</h1><p>Define your store's visual language once. Reuse it throughout your storefront.</p></div>
          <nav className={styles.tabNav} aria-label="Design system sections">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`${styles.tabButton} ${activeTab === tab.id ? styles.tabButtonActive : ""}`} aria-current={activeTab === tab.id ? "page" : undefined}><Icon size={17} /><span>{tab.label}</span><ChevronRight size={14} /></button>;
            })}
          </nav>
          <div className={styles.sidebarFooter}><span className={styles.statusDot} />Local development settings<div>Saved to this project only</div></div>
        </aside>

        <section className={styles.content}>
          <div className={styles.contentHeading}><div><span className={styles.eyebrow}>GLOBAL STYLES</span><h2>{tabs.find((tab) => tab.id === activeTab)?.label}</h2><p>{tabDescription}</p></div><button type="button" className={styles.resetButton} onClick={() => void reset()} disabled={saving}><RotateCcw size={14} /> Reset defaults</button></div>

          {error ? <div className={styles.errorBanner}>{error}</div> : null}
          {loading ? <div className={styles.loading}><LoaderCircle size={18} className={styles.spin} /> Loading design settings…</div> : (
            <div className={styles.editorGrid}>
              <div className={styles.formPanel}>
                {activeTab === "brand" && <>
                  <div className={styles.sectionHeading}><div><h3>Brand identity</h3><p>Give your storefront a consistent brand foundation.</p></div></div>
                  <div className={styles.formGrid}>
                    <Field label="Brand / store name" hint="Used as the identity label in the design system."><TextInput value={draft.brand.name} onChange={(value) => updateSection("brand", "name", value)} placeholder="Your store name" /></Field>
                    <Field label="Brand tagline"><TextInput value={draft.brand.tagline} onChange={(value) => updateSection("brand", "tagline", value)} placeholder="A short brand statement" /></Field>
                  </div>
                  <div className={styles.infoCard}><Sparkles size={18} /><div><strong>One source of truth</strong><p>Brand settings and tokens are saved globally. Component-level values can still override them when a design needs a special treatment.</p></div></div>
                </>}

                {activeTab === "colors" && <>
                  <div className={styles.sectionHeading}><div><h3>Color palette</h3><p>Set the semantic colors used by your storefront.</p></div><span className={styles.tokenCount}>{colorLabels.length} tokens</span></div>
                  <div className={styles.colorGrid}>{colorLabels.map(([key, label, hint]) => <div className={styles.colorRow} key={key}><div className={styles.colorMeta}><span className={styles.swatch} style={{ background: draft.colors[key] }} /><div><strong>{label}</strong><small>{hint}</small></div></div><ColorInput value={draft.colors[key]} onChange={(value) => updateSection("colors", key, value)} /></div>)}</div>
                </>}

                {activeTab === "typography" && <>
                  <div className={styles.sectionHeading}><div><h3>Type system</h3><p>Choose font stacks and establish a consistent type scale.</p></div></div>
                  <div className={styles.formGrid}>
                    {(["headingFont", "bodyFont"] as const).map((key) => <Field key={key} label={key === "headingFont" ? "Heading font" : "Body font"} hint="Choose a preset or enter a custom CSS font stack."><select className={styles.textInput} value={fontPresets.some((preset) => preset.value === draft.typography[key]) ? draft.typography[key] : "custom"} onChange={(event) => { if (event.target.value !== "custom") updateSection("typography", key, event.target.value); }}><option value="custom">Custom font stack</option>{fontPresets.map((preset) => <option value={preset.value} key={preset.label}>{preset.label}</option>)}</select><TextInput value={draft.typography[key]} onChange={(value) => updateSection("typography", key, value)} placeholder="Inter, Arial, sans-serif" /></Field>)}
                    <Field label="Monospace font"><TextInput value={draft.typography.monoFont} onChange={(value) => updateSection("typography", "monoFont", value)} /></Field>
                    <Field label="Base font size"><NumberInput value={draft.typography.baseSize} min={10} max={24} onChange={(value) => updateSection("typography", "baseSize", value)} suffix="px" /></Field>
                    <Field label="Body line height"><NumberInput value={draft.typography.bodyLineHeight} min={1} max={2.5} step={0.05} onChange={(value) => updateSection("typography", "bodyLineHeight", value)} /></Field>
                    <Field label="Heading weight"><NumberInput value={draft.typography.headingWeight} min={100} max={900} step={50} onChange={(value) => updateSection("typography", "headingWeight", value)} /></Field>
                    <Field label="Body weight"><NumberInput value={draft.typography.bodyWeight} min={100} max={900} step={50} onChange={(value) => updateSection("typography", "bodyWeight", value)} /></Field>
                    <Field label="Heading letter spacing"><TextInput value={draft.typography.letterSpacing} onChange={(value) => updateSection("typography", "letterSpacing", value)} placeholder="-0.02em" /></Field>
                  </div>
                </>}

                {activeTab === "buttons" && <>
                  <div className={styles.sectionHeading}><div><h3>Button presets</h3><p>Define reusable primary and secondary button styles.</p></div></div>
                  <div className={styles.buttonPresetGrid}>
                    <div className={styles.presetCard}><div className={styles.presetHeader}><strong>Primary button</strong><span>Primary action</span></div><div className={styles.formGrid}><Field label="Background"><ColorInput value={draft.buttons.primaryBackground} onChange={(value) => updateSection("buttons", "primaryBackground", value)} /></Field><Field label="Text color"><ColorInput value={draft.buttons.primaryText} onChange={(value) => updateSection("buttons", "primaryText", value)} /></Field><Field label="Border color"><TextInput value={draft.buttons.primaryBorder} onChange={(value) => updateSection("buttons", "primaryBorder", value)} /></Field><Field label="Radius"><TextInput value={draft.buttons.primaryRadius} onChange={(value) => updateSection("buttons", "primaryRadius", value)} /></Field><Field label="Horizontal padding"><TextInput value={draft.buttons.primaryPaddingX} onChange={(value) => updateSection("buttons", "primaryPaddingX", value)} /></Field><Field label="Vertical padding"><TextInput value={draft.buttons.primaryPaddingY} onChange={(value) => updateSection("buttons", "primaryPaddingY", value)} /></Field><Field label="Font weight"><NumberInput value={draft.buttons.primaryWeight} min={100} max={900} step={50} onChange={(value) => updateSection("buttons", "primaryWeight", value)} /></Field></div></div>
                    <div className={styles.presetCard}><div className={styles.presetHeader}><strong>Secondary button</strong><span>Secondary action</span></div><div className={styles.formGrid}><Field label="Background"><TextInput value={draft.buttons.secondaryBackground} onChange={(value) => updateSection("buttons", "secondaryBackground", value)} /></Field><Field label="Text color"><ColorInput value={draft.buttons.secondaryText} onChange={(value) => updateSection("buttons", "secondaryText", value)} /></Field><Field label="Border color"><TextInput value={draft.buttons.secondaryBorder} onChange={(value) => updateSection("buttons", "secondaryBorder", value)} /></Field><Field label="Radius"><TextInput value={draft.buttons.secondaryRadius} onChange={(value) => updateSection("buttons", "secondaryRadius", value)} /></Field><Field label="Horizontal padding"><TextInput value={draft.buttons.secondaryPaddingX} onChange={(value) => updateSection("buttons", "secondaryPaddingX", value)} /></Field><Field label="Vertical padding"><TextInput value={draft.buttons.secondaryPaddingY} onChange={(value) => updateSection("buttons", "secondaryPaddingY", value)} /></Field><Field label="Font weight"><NumberInput value={draft.buttons.secondaryWeight} min={100} max={900} step={50} onChange={(value) => updateSection("buttons", "secondaryWeight", value)} /></Field></div></div>
                  </div>
                </>}

                {activeTab === "tokens" && <>
                  <div className={styles.sectionHeading}><div><h3>Design tokens</h3><p>Reusable spacing, corner radius, elevation and container values.</p></div></div>
                  <div className={styles.formGrid}>
                    <Field label="Spacing · XS"><TextInput value={draft.tokens.spacingXs} onChange={(value) => updateSection("tokens", "spacingXs", value)} /></Field>
                    <Field label="Spacing · SM"><TextInput value={draft.tokens.spacingSm} onChange={(value) => updateSection("tokens", "spacingSm", value)} /></Field>
                    <Field label="Spacing · MD"><TextInput value={draft.tokens.spacingMd} onChange={(value) => updateSection("tokens", "spacingMd", value)} /></Field>
                    <Field label="Spacing · LG"><TextInput value={draft.tokens.spacingLg} onChange={(value) => updateSection("tokens", "spacingLg", value)} /></Field>
                    <Field label="Spacing · XL"><TextInput value={draft.tokens.spacingXl} onChange={(value) => updateSection("tokens", "spacingXl", value)} /></Field>
                    <Field label="Spacing · 2XL"><TextInput value={draft.tokens.spacing2xl} onChange={(value) => updateSection("tokens", "spacing2xl", value)} /></Field>
                    <Field label="Radius · SM"><TextInput value={draft.tokens.radiusSm} onChange={(value) => updateSection("tokens", "radiusSm", value)} /></Field>
                    <Field label="Radius · MD"><TextInput value={draft.tokens.radiusMd} onChange={(value) => updateSection("tokens", "radiusMd", value)} /></Field>
                    <Field label="Radius · LG"><TextInput value={draft.tokens.radiusLg} onChange={(value) => updateSection("tokens", "radiusLg", value)} /></Field>
                    <Field label="Radius · Full"><TextInput value={draft.tokens.radiusFull} onChange={(value) => updateSection("tokens", "radiusFull", value)} /></Field>
                    <Field label="Shadow · SM"><TextInput value={draft.tokens.shadowSm} onChange={(value) => updateSection("tokens", "shadowSm", value)} /></Field>
                    <Field label="Shadow · MD"><TextInput value={draft.tokens.shadowMd} onChange={(value) => updateSection("tokens", "shadowMd", value)} /></Field>
                    <Field label="Shadow · LG"><TextInput value={draft.tokens.shadowLg} onChange={(value) => updateSection("tokens", "shadowLg", value)} /></Field>
                    <Field label="Content container width"><TextInput value={draft.tokens.containerWidth} onChange={(value) => updateSection("tokens", "containerWidth", value)} /></Field>
                  </div>
                </>}
              </div>

              <aside className={styles.previewColumn}>
                <div className={styles.previewCard}>
                  <div className={styles.previewHeader}><div><span className={styles.eyebrow}>LIVE PREVIEW</span><h3>{draft.brand.name || "Your brand"}</h3></div><Eye size={17} /></div>
                  <p className={styles.previewTagline}>{draft.brand.tagline}</p>
                  <div className={styles.previewPalette}>{colorLabels.slice(0, 8).map(([key, label]) => <div key={key} title={`${label}: ${draft.colors[key]}`} style={{ background: draft.colors[key] }} />)}</div>
                  <div className={styles.previewType}><h2 style={{ fontFamily: draft.typography.headingFont, fontWeight: draft.typography.headingWeight }}>Designed to feel right.</h2><p style={{ fontFamily: draft.typography.bodyFont, fontSize: `${draft.typography.baseSize}px`, lineHeight: draft.typography.bodyLineHeight }}>A consistent visual language helps every page feel like part of the same store.</p></div>
                  <div className={styles.previewButtons}><button type="button" className={styles.previewPrimary}>Primary action</button><button type="button" className={styles.previewSecondary}>Secondary</button></div>
                  <div className={styles.previewTokenList}><span><i style={{ width: draft.tokens.spacingMd }} />Spacing MD</span><span><i style={{ borderRadius: draft.tokens.radiusMd }} />Radius MD</span></div>
                </div>
                <div className={styles.tokenHelp}><Check size={15} /><div><strong>Global tokens are reusable</strong><p>Use values such as <code>var(--vos-color-primary)</code>, <code>var(--vos-font-heading)</code>, <code>var(--vos-space-md)</code> and <code>var(--vos-radius-lg)</code> in component design fields.</p></div></div>
              </aside>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
