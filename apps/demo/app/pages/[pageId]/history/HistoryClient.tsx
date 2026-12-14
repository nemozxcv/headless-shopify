"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, GitCompareArrows, History, RotateCcw, Save, ShieldCheck } from "lucide-react";
import styles from "./history.module.css";

type VersionSummary = { id: string; pageId: string; title: string; message: string; createdAt: string };
type VersionDetail = VersionSummary & { data: { content?: unknown[]; [key: string]: unknown }; seo: Record<string, unknown> };

export function HistoryClient({ pageId, pageTitle }: { pageId: string; pageTitle: string }) {
  const [versions, setVersions] = useState<VersionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("Manual checkpoint");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [details, setDetails] = useState<Record<string, VersionDetail>>({});

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/pages/${pageId}/versions`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load history.");
      setVersions(result.versions || []);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to load history."); }
    finally { setLoading(false); }
  }, [pageId]);

  useEffect(() => { void load(); }, [load]);

  const createCheckpoint = async () => {
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/pages/${pageId}/versions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to create checkpoint.");
      setMessage("Manual checkpoint"); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to create checkpoint."); }
    finally { setBusy(false); }
  };

  const toggleCompare = async (versionId: string) => {
    setSelected((current) => current.includes(versionId) ? current.filter((item) => item !== versionId) : current.length >= 2 ? [current[1], versionId] : [...current, versionId]);
    if (!details[versionId]) {
      const response = await fetch(`/api/pages/${pageId}/versions/${versionId}`, { cache: "no-store" });
      const result = await response.json();
      if (response.ok) setDetails((current) => ({ ...current, [versionId]: result.revision }));
    }
  };

  const restore = async (version: VersionSummary) => {
    if (!window.confirm(`Restore "${version.message}" from ${new Date(version.createdAt).toLocaleString()}? The current draft will first be saved as a checkpoint.`)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/pages/${pageId}/versions/${version.id}/restore`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to restore version.");
      window.location.href = `/pages`;
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to restore version."); }
    finally { setBusy(false); }
  };

  const comparison = useMemo(() => selected.map((id) => details[id]).filter((version): version is VersionDetail => Boolean(version)), [selected, details]);

  return (
    <main className={styles.page}>
      <header className={styles.topbar}><a href="/pages" className={styles.back}><ArrowLeft size={15} /> Pages</a><span className={styles.brand}>SHOPIFY VISUAL OS</span></header>
      <section className={styles.content}>
        <p className={styles.eyebrow}>PUBLISHING / VERSION HISTORY</p>
        <div className={styles.heading}><div><h1>Version history</h1><p>{pageTitle} · Review checkpoints and restore a previous draft.</p></div><span className={styles.count}>{versions.length} versions</span></div>
        <div className={styles.checkpoint}><div><strong>Create checkpoint</strong><span>Save the current draft as a named revision before a major change.</span></div><div className={styles.checkpointActions}><input value={message} onChange={(event) => setMessage(event.target.value)} maxLength={180} aria-label="Checkpoint name" /><button type="button" onClick={() => void createCheckpoint()} disabled={busy}><Save size={14} /> Save version</button></div></div>
        {error && <div className={styles.error}>{error}</div>}
        {comparison.length === 2 && <section className={styles.compare}><div className={styles.compareTitle}><GitCompareArrows size={16} /> Selected version comparison</div><div className={styles.compareGrid}>{comparison.map((version) => <div key={version.id}><strong>{version.message}</strong><span>{new Date(version.createdAt).toLocaleString()}</span><small>{version.data.content?.length ?? 0} top-level content blocks</small><small>SEO title: {String(version.seo.metaTitle || "Not set")}</small></div>)}</div></section>}
        <div className={styles.timelineTitle}><History size={16} /> Saved checkpoints</div>
        {loading ? <div className={styles.empty}>Loading revision history…</div> : versions.length === 0 ? <div className={styles.empty}><ShieldCheck size={24} /><strong>No checkpoints yet</strong><span>A checkpoint is also created automatically before publishing and restoring.</span></div> : <div className={styles.list}>{versions.map((version, index) => <article className={styles.row} key={version.id}><div className={styles.marker}>{index === 0 ? <span className={styles.latest}>Latest</span> : <span className={styles.dot} />}</div><div className={styles.versionText}><strong>{version.message}</strong><span>{version.title}</span><small>{new Date(version.createdAt).toLocaleString()}</small></div><div className={styles.actions}><button type="button" className={selected.includes(version.id) ? styles.selected : ""} onClick={() => void toggleCompare(version.id)}><GitCompareArrows size={14} /> Compare</button><button type="button" onClick={() => void restore(version)} disabled={busy}><RotateCcw size={14} /> Restore</button></div></article>)}</div>}
      </section>
    </main>
  );
}
