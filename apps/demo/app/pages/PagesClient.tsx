"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft, ArrowUpRight, Copy, Eye, FilePlus2, FileText, History, LoaderCircle,
  MoreHorizontal, Pencil, Plus, Search, Settings2, Trash2, Upload, Download,
} from "lucide-react";
import styles from "./pages.module.css";

type PageRecord = {
  id: string; slug: string; title: string; description: string;
  status: "draft" | "published"; createdAt: string; updatedAt: string;
  publishedAt?: string;
  hasPublishedVersion: boolean;
};

function getEditHref(page: PageRecord): string { return page.slug === "home" ? "/edit" : `/${page.slug}/edit`; }

export function PagesClient() {
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadPages = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/pages", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load pages.");
      setPages(result.pages || []);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to load pages."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadPages(); }, [loadPages]);

  const createPage = async () => {
    const title = newTitle.trim(); if (!title) return;
    setCreating(true); setError("");
    try {
      const response = await fetch("/api/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to create page.");
      window.location.href = getEditHref(result.page);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to create page."); setCreating(false); }
  };

  const duplicatePage = async (page: PageRecord) => {
    setBusyId(page.id); setError("");
    try {
      const sourceResponse = await fetch(`/api/pages/${page.id}`, { cache: "no-store" });
      const source = await sourceResponse.json();
      if (!sourceResponse.ok) throw new Error(source.error || "Unable to read source page.");
      const response = await fetch("/api/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: `${page.title} copy`, data: source.page.data, description: page.description }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to duplicate page.");
      await loadPages();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to duplicate page."); }
    finally { setBusyId(null); }
  };

  const saveRename = async (page: PageRecord) => {
    if (!renameValue.trim()) return;
    setBusyId(page.id);
    try {
      const response = await fetch(`/api/pages/${page.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: renameValue.trim() }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to rename page.");
      setRenamingId(null); await loadPages();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to rename page."); }
    finally { setBusyId(null); }
  };

  const removePage = async (page: PageRecord) => {
    if (!window.confirm(`Delete "${page.title}"? This also removes its local revision history.`)) return;
    setBusyId(page.id);
    try {
      const response = await fetch(`/api/pages/${page.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to delete page.");
      setPages((current) => current.filter((item) => item.id !== page.id));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to delete page."); }
    finally { setBusyId(null); }
  };

  const publishPage = async (page: PageRecord) => {
    setBusyId(page.id); setError("");
    try {
      const response = await fetch(`/api/pages/${page.id}/publish`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to publish page.");
      await loadPages();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to publish page."); }
    finally { setBusyId(null); }
  };

  const unpublishPage = async (page: PageRecord) => {
    if (!window.confirm(`Unpublish "${page.title}"? Its public storefront URL will stop displaying this page.`)) return;
    setBusyId(page.id); setError("");
    try {
      const response = await fetch(`/api/pages/${page.id}/publish`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to unpublish page.");
      await loadPages();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to unpublish page."); }
    finally { setBusyId(null); }
  };

  const openPreview = async (page: PageRecord) => {
    setBusyId(page.id); setError("");
    const previewWindow = window.open("about:blank", "_blank");
    try {
      const response = await fetch(`/api/pages/${page.id}/preview`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to create preview.");
      if (previewWindow) previewWindow.location.href = result.url;
      else throw new Error("Your browser blocked the preview tab. Allow pop-ups and try again.");
    } catch (cause) { if (previewWindow) previewWindow.close(); setError(cause instanceof Error ? cause.message : "Unable to create preview."); }
    finally { setBusyId(null); }
  };

  const filteredPages = pages.filter((page) => `${page.title} ${page.slug}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className={styles.page}>
      <div className={styles.topbar}><a href="/edit" className={styles.backLink}><ArrowLeft size={15} /> Editor</a><div className={styles.topbarRight}><span className={styles.workspaceLabel}>NEMO STOREFRONT</span><span className={styles.avatar}>N</span></div></div>
      <section className={styles.content}>
        <div className={styles.headingRow}><div><p className={styles.eyebrow}>STORE CONTENT</p><h1>Pages</h1><p className={styles.subtitle}>Create, organize, preview and publish your storefront pages.</p></div><span className={styles.pageCount}>{pages.length} {pages.length === 1 ? "page" : "pages"}</span></div>
        <div className={styles.actionRow}><div className={styles.searchBox}><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search pages" aria-label="Search pages" /></div><div className={styles.createBox}><input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void createPage(); }} placeholder="New page name" aria-label="New page name" /><button type="button" onClick={() => void createPage()} disabled={creating || !newTitle.trim()}><Plus size={15} /> {creating ? "Creating…" : "Create page"}</button></div></div>
        {error && <div className={styles.error}>{error}</div>}
        <div className={styles.listHeader}><span>PAGE</span><span>STATUS</span><span>LAST UPDATED</span><span>MANAGE</span></div>
        {loading ? <div className={styles.loading}><LoaderCircle size={18} className={styles.spin} /> Loading pages…</div> : filteredPages.length ? (
          <div className={styles.pageList}>{filteredPages.map((page) => (
            <article className={styles.pageRow} key={page.id}>
              <div className={styles.pageIdentity}><div className={styles.fileIcon}><FileText size={18} /></div><div className={styles.pageMeta}>{renamingId === page.id ? <div className={styles.renameBox}><input value={renameValue} onChange={(event) => setRenameValue(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void saveRename(page); if (event.key === "Escape") setRenamingId(null); }} autoFocus /><button type="button" onClick={() => void saveRename(page)}>Save</button><button type="button" onClick={() => setRenamingId(null)}>Cancel</button></div> : <a className={styles.pageTitle} href={getEditHref(page)}>{page.title}<ArrowUpRight size={13} /></a>}<span className={styles.slug}>/{page.slug === "home" ? "" : page.slug}</span></div></div>
              <div><span className={`${styles.status} ${page.hasPublishedVersion ? styles.published : styles.draft}`}>{page.hasPublishedVersion ? (page.status === "draft" ? "Live · draft changes" : "Published") : "Draft"}</span></div>
              <div className={styles.updated}>{new Date(page.updatedAt).toLocaleString()}</div>
              <div className={styles.rowActions}>
                <a href={getEditHref(page)} title="Edit page" aria-label="Edit page"><Pencil size={15} /></a>
                <button type="button" title="Preview draft" aria-label="Preview draft" disabled={busyId === page.id} onClick={() => void openPreview(page)}><Eye size={15} /></button>
                <button type="button" title={page.hasPublishedVersion ? "Publish draft changes" : "Publish page"} aria-label={page.hasPublishedVersion ? "Publish draft changes" : "Publish page"} disabled={busyId === page.id} onClick={() => void publishPage(page)}><Upload size={15} /></button>
                {page.hasPublishedVersion && <button type="button" title="Unpublish page" aria-label="Unpublish page" disabled={busyId === page.id} onClick={() => void unpublishPage(page)}><Download size={15} /></button>}
                <a href={`/pages/${page.id}/history`} title="Version history" aria-label="Version history"><History size={15} /></a>
                <a href={`/pages/${page.id}/seo`} title="SEO settings" aria-label="SEO settings"><Settings2 size={15} /></a>
                <button type="button" title="Duplicate page" aria-label="Duplicate page" disabled={busyId === page.id} onClick={() => void duplicatePage(page)}><Copy size={15} /></button>
                <button type="button" title="Rename page" aria-label="Rename page" onClick={() => { setRenamingId(page.id); setRenameValue(page.title); }}><MoreHorizontal size={16} /></button>
                <button type="button" title="Delete page" aria-label="Delete page" disabled={busyId === page.id} onClick={() => void removePage(page)}><Trash2 size={15} /></button>
              </div>
            </article>
          ))}</div>
        ) : <div className={styles.emptyState}><div className={styles.emptyIcon}><FilePlus2 size={22} /></div><h2>{search ? "No matching pages" : "Your page library is ready"}</h2><p>{search ? "Try a different search term." : "Create your first page to start building your storefront."}</p></div>}
      </section>
    </main>
  );
}
