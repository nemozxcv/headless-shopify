"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, Search, Save } from "lucide-react";
import styles from "./seo.module.css";

type SeoState = {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  openGraphTitle: string;
  openGraphDescription: string;
  openGraphImage: string;
  noIndex: boolean;
};

const emptySeo: SeoState = { metaTitle: "", metaDescription: "", canonicalUrl: "", openGraphTitle: "", openGraphDescription: "", openGraphImage: "", noIndex: false };

export function SeoClient({ pageId, pageTitle, pageSlug, initialSeo }: { pageId: string; pageTitle: string; pageSlug: string; initialSeo?: Partial<SeoState> }) {
  const [seo, setSeo] = useState<SeoState>({ ...emptySeo, ...initialSeo });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const update = (field: keyof SeoState, value: string | boolean) => setSeo((current) => ({ ...current, [field]: value }));

  const save = async () => {
    setSaving(true); setStatus(""); setError("");
    try {
      const response = await fetch(`/api/pages/${pageId}/seo`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(seo) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save SEO settings.");
      setSeo({ ...emptySeo, ...result.seo }); setStatus("SEO settings saved");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to save SEO settings."); }
    finally { setSaving(false); }
  };

  const previewTitle = seo.metaTitle || pageTitle;
  const previewDescription = seo.metaDescription || "Add a meta description to help describe this page in search results.";

  return (
    <main className={styles.page}>
      <header className={styles.topbar}><a href="/pages" className={styles.back}><ArrowLeft size={15} /> Pages</a><span className={styles.brand}>SHOPIFY VISUAL OS</span></header>
      <section className={styles.content}>
        <p className={styles.eyebrow}>PUBLISHING / SEARCH APPEARANCE</p>
        <div className={styles.heading}><div><h1>SEO settings</h1><p>{pageTitle} · Configure metadata used by the published page.</p></div><a className={styles.editLink} href={pageSlug === "home" ? "/edit" : `/${pageSlug}/edit`}>Edit page</a></div>
        <div className={styles.grid}>
          <section className={styles.formCard}>
            <div className={styles.sectionTitle}><Search size={16} /><div><strong>Search engine listing</strong><span>SEO changes appear on the live page after you publish the draft.</span></div></div>
            <label className={styles.field}><span>Meta title <small>{seo.metaTitle.length}/180</small></span><input value={seo.metaTitle} maxLength={180} onChange={(event) => update("metaTitle", event.target.value)} placeholder={pageTitle} /></label>
            <label className={styles.field}><span>Meta description <small>{seo.metaDescription.length}/500</small></span><textarea rows={4} value={seo.metaDescription} maxLength={500} onChange={(event) => update("metaDescription", event.target.value)} placeholder="Describe this page for search engines…" /></label>
            <label className={styles.field}><span>Canonical URL</span><input type="url" value={seo.canonicalUrl} onChange={(event) => update("canonicalUrl", event.target.value)} placeholder="https://example.com/page" /></label>
            <label className={styles.toggle}><input type="checkbox" checked={seo.noIndex} onChange={(event) => update("noIndex", event.target.checked)} /><span><strong>Discourage search indexing</strong><small>Add a noindex directive to this page.</small></span></label>
            <div className={styles.sectionTitle}><span className={styles.ogMark}>OG</span><div><strong>Social sharing</strong><span>Open Graph metadata used by social platforms.</span></div></div>
            <label className={styles.field}><span>Social title</span><input value={seo.openGraphTitle} maxLength={180} onChange={(event) => update("openGraphTitle", event.target.value)} placeholder={previewTitle} /></label>
            <label className={styles.field}><span>Social description</span><textarea rows={3} value={seo.openGraphDescription} maxLength={500} onChange={(event) => update("openGraphDescription", event.target.value)} placeholder={previewDescription} /></label>
            <label className={styles.field}><span>Social image URL</span><input type="url" value={seo.openGraphImage} onChange={(event) => update("openGraphImage", event.target.value)} placeholder="https://cdn.example.com/social-image.jpg" /></label>
            {error && <div className={styles.error}>{error}</div>}
            {status && <div className={styles.success}><CheckCircle2 size={14} /> {status}</div>}
            <button type="button" className={styles.save} disabled={saving} onClick={() => void save()}><Save size={15} /> {saving ? "Saving…" : "Save SEO settings"}</button>
          </section>
          <aside className={styles.previewCard}><p className={styles.eyebrow}>SEARCH PREVIEW</p><div className={styles.googleTitle}>{previewTitle}</div><div className={styles.googleUrl}>your-store.example.com/{pageSlug === "home" ? "" : pageSlug}</div><p className={styles.googleDescription}>{previewDescription}</p><div className={styles.note}>This is an approximate preview. Search engines may choose different titles or snippets.</div></aside>
        </div>
      </section>
    </main>
  );
}
