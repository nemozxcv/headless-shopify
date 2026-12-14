import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export type PageSeo = {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  openGraphTitle: string;
  openGraphDescription: string;
  openGraphImage: string;
  noIndex: boolean;
};

export type StoredPage = {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: "draft" | "published";
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  seo?: PageSeo;
  publishedData?: Record<string, unknown>;
  publishedSeo?: PageSeo;
  publishedAt?: string;
  publishedRevisionId?: string;
  publishedTitle?: string;
  publishedDescription?: string;
};

export type PageRevision = {
  id: string;
  pageId: string;
  title: string;
  description: string;
  message: string;
  createdAt: string;
  data: Record<string, unknown>;
  seo: PageSeo;
};

export type PreviewSnapshot = {
  token: string;
  pageId: string;
  title: string;
  description: string;
  slug: string;
  data: Record<string, unknown>;
  seo: PageSeo;
  createdAt: string;
  expiresAt: string;
};

const dataDirectory = path.join(process.cwd(), ".data");
const pagesDirectory = path.join(dataDirectory, "pages");
const revisionsDirectory = path.join(dataDirectory, "revisions");
const previewsDirectory = path.join(dataDirectory, "previews");
const safeIdPattern = /^[a-z0-9][a-z0-9-]{0,79}$/;
const safeTokenPattern = /^[a-f0-9]{48}$/;
const reservedSlugs = new Set(["api", "edit", "pages", "preview", "design-system", "custom-ui", "rsc", "runtime-css-debug"]);

export const defaultPageSeo: PageSeo = {
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  openGraphTitle: "",
  openGraphDescription: "",
  openGraphImage: "",
  noIndex: false,
};

export function normalizePageSeo(value: unknown): PageSeo {
  if (!value || typeof value !== "object") return { ...defaultPageSeo };
  const source = value as Partial<PageSeo>;
  return {
    metaTitle: typeof source.metaTitle === "string" ? source.metaTitle : "",
    metaDescription: typeof source.metaDescription === "string" ? source.metaDescription : "",
    canonicalUrl: typeof source.canonicalUrl === "string" ? source.canonicalUrl : "",
    openGraphTitle: typeof source.openGraphTitle === "string" ? source.openGraphTitle : "",
    openGraphDescription: typeof source.openGraphDescription === "string" ? source.openGraphDescription : "",
    openGraphImage: typeof source.openGraphImage === "string" ? source.openGraphImage : "",
    noIndex: source.noIndex === true,
  };
}

export function slugifyPageTitle(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
  return slug || "new-page";
}

export function pageIdFromPath(pagePath: string): string {
  const trimmed = pagePath.replace(/^\/+|\/+$/g, "");
  return trimmed ? slugifyPageTitle(trimmed.replace(/\//g, "-")) : "home";
}

function assertSafePageId(id: string): void {
  if (!safeIdPattern.test(id)) throw new Error("Invalid page identifier.");
}

function getPageFilePath(id: string): string {
  assertSafePageId(id);
  return path.join(pagesDirectory, `${id}.json`);
}

function getRevisionDirectory(id: string): string {
  assertSafePageId(id);
  return path.join(revisionsDirectory, id);
}

function getRevisionFilePath(pageId: string, revisionId: string): string {
  assertSafePageId(pageId);
  if (!/^[a-z0-9-]{1,100}$/.test(revisionId)) throw new Error("Invalid revision identifier.");
  return path.join(getRevisionDirectory(pageId), `${revisionId}.json`);
}

function getPreviewFilePath(token: string): string {
  if (!safeTokenPattern.test(token)) throw new Error("Invalid preview token.");
  return path.join(previewsDirectory, `${token}.json`);
}

async function ensureDirectory(directory: string): Promise<void> {
  await mkdir(directory, { recursive: true });
}

function isPageData(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value) && Array.isArray((value as { content?: unknown }).content);
}

function isStoredPage(value: unknown): value is StoredPage {
  if (!value || typeof value !== "object") return false;
  const page = value as Partial<StoredPage>;
  return typeof page.id === "string" && typeof page.slug === "string" && typeof page.title === "string" &&
    (page.status === "draft" || page.status === "published") && isPageData(page.data) &&
    typeof page.createdAt === "string" && typeof page.updatedAt === "string" &&
    (page.publishedData === undefined || isPageData(page.publishedData));
}

function normalizePage(page: StoredPage): StoredPage {
  return { ...page, seo: normalizePageSeo(page.seo) };
}

async function writeJsonAtomic(filePath: string, value: unknown): Promise<void> {
  await ensureDirectory(path.dirname(filePath));
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporaryPath, filePath);
}

export async function getPage(id: string): Promise<StoredPage | null> {
  await ensureDirectory(pagesDirectory);
  try {
    const parsed: unknown = JSON.parse(await readFile(getPageFilePath(id), "utf8"));
    return isStoredPage(parsed) ? normalizePage(parsed) : null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function getPageBySlug(slug: string): Promise<StoredPage | null> {
  const normalizedSlug = slug.replace(/^\/+|\/+$/g, "") || "home";
  const direct = await getPage(pageIdFromPath(normalizedSlug));
  if (direct && direct.slug === normalizedSlug) return direct;
  const pages = await listPages();
  return pages.find((page) => page.slug === normalizedSlug) || null;
}

export async function listPages(): Promise<StoredPage[]> {
  await ensureDirectory(pagesDirectory);
  const entries = await readdir(pagesDirectory, { withFileTypes: true });
  const pages = await Promise.all(entries.filter((entry) => entry.isFile() && entry.name.endsWith(".json")).map(async (entry) => {
    try {
      const parsed: unknown = JSON.parse(await readFile(path.join(pagesDirectory, entry.name), "utf8"));
      return isStoredPage(parsed) ? normalizePage(parsed) : null;
    } catch {
      return null;
    }
  }));
  return pages.filter((page): page is StoredPage => page !== null).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

async function writePage(page: StoredPage): Promise<StoredPage> {
  await writeJsonAtomic(getPageFilePath(page.id), page);
  return normalizePage(page);
}

export async function createPage(input: { title: string; slug?: string; description?: string; data?: Record<string, unknown> }): Promise<StoredPage> {
  let baseSlug = slugifyPageTitle(input.slug || input.title);
  if (reservedSlugs.has(baseSlug)) baseSlug = `${baseSlug}-page`;
  const occupied = new Set((await listPages()).map((page) => page.slug));
  let slug = baseSlug;
  let suffix = 2;
  while (occupied.has(slug)) { slug = `${baseSlug}-${suffix}`; suffix += 1; }
  if (input.data && !isPageData(input.data)) throw new Error("Invalid page data: content must be an array.");
  const now = new Date().toISOString();
  return writePage({
    id: slug, slug, title: input.title.trim() || "Untitled page", description: input.description?.trim() || "",
    status: "draft", data: input.data || { root: { props: { title: input.title || "Untitled page" } }, content: [], zones: {} },
    createdAt: now, updatedAt: now, seo: { ...defaultPageSeo },
  });
}

export async function upsertPage(id: string, input: { title?: string; description?: string; status?: "draft" | "published"; data?: Record<string, unknown> }): Promise<StoredPage> {
  assertSafePageId(id);
  const existing = await getPage(id);
  const now = new Date().toISOString();
  const title = input.title?.trim() || existing?.title || (id === "home" ? "Home page" : id.replace(/-/g, " "));
  const nextData = input.data || existing?.data || { root: { props: { title } }, content: [], zones: {} };
  if (!isPageData(nextData)) throw new Error("Invalid page data: content must be an array.");
  const status = input.status || existing?.status || "draft";
  const page: StoredPage = {
    id, slug: existing?.slug || id, title, description: input.description ?? existing?.description ?? "", status,
    data: nextData, createdAt: existing?.createdAt || now, updatedAt: now,
    seo: normalizePageSeo(existing?.seo),
    publishedData: existing?.publishedData,
    publishedSeo: existing?.publishedSeo,
    publishedAt: existing?.publishedAt,
    publishedRevisionId: existing?.publishedRevisionId,
    publishedTitle: existing?.publishedTitle,
    publishedDescription: existing?.publishedDescription,
  };
  if (input.status === "published") {
    page.publishedData = nextData;
    page.publishedSeo = normalizePageSeo(page.seo);
    page.publishedTitle = page.title;
    page.publishedDescription = page.description;
    page.publishedAt = now;
  }
  return writePage(page);
}

export async function updatePage(id: string, input: { title?: string; description?: string; status?: "draft" | "published" }): Promise<StoredPage | null> {
  const existing = await getPage(id);
  if (!existing) return null;
  const now = new Date().toISOString();
  const next: StoredPage = {
    ...existing,
    title: input.title?.trim() || existing.title,
    description: input.description ?? existing.description,
    status: input.status || existing.status,
    updatedAt: now,
  };
  if (input.status === "published") { next.publishedData = existing.data; next.publishedSeo = normalizePageSeo(existing.seo); next.publishedTitle = next.title; next.publishedDescription = next.description; next.publishedAt = now; }
  else if ((input.title !== undefined || input.description !== undefined) && existing.publishedData) next.status = "draft";
  return writePage(next);
}

export async function updatePageSeo(id: string, seoInput: Partial<PageSeo>): Promise<StoredPage | null> {
  const existing = await getPage(id);
  if (!existing) return null;
  const supplied = Object.fromEntries(Object.entries(seoInput).filter(([, value]) => value !== undefined));
  const seo = normalizePageSeo({ ...normalizePageSeo(existing.seo), ...supplied });
  return writePage({ ...existing, seo, status: existing.publishedData ? "draft" : existing.status, updatedAt: new Date().toISOString() });
}

export async function createRevision(pageId: string, message = "Manual checkpoint"): Promise<PageRevision> {
  const page = await getPage(pageId);
  if (!page) throw new Error("Page not found.");
  const createdAt = new Date().toISOString();
  const id = `${createdAt.replace(/[^0-9]/g, "").slice(0, 14)}-${randomUUID().slice(0, 8)}`;
  const revision: PageRevision = {
    id, pageId, title: page.title, description: page.description, message: message.trim().slice(0, 180) || "Manual checkpoint",
    createdAt, data: page.data, seo: normalizePageSeo(page.seo),
  };
  await writeJsonAtomic(getRevisionFilePath(pageId, id), revision);
  return revision;
}

export async function listRevisions(pageId: string): Promise<Array<Omit<PageRevision, "data" | "seo">>> {
  await ensureDirectory(getRevisionDirectory(pageId));
  const entries = await readdir(getRevisionDirectory(pageId), { withFileTypes: true });
  const revisions = await Promise.all(entries.filter((entry) => entry.isFile() && entry.name.endsWith(".json")).map(async (entry) => {
    try {
      const revision = JSON.parse(await readFile(getRevisionFilePath(pageId, entry.name.replace(/\.json$/, "")), "utf8")) as PageRevision;
      if (revision.pageId !== pageId || typeof revision.id !== "string" || !isPageData(revision.data)) return null;
      const { data: _data, seo: _seo, ...summary } = revision;
      return summary;
    } catch { return null; }
  }));
  return revisions.filter((revision): revision is Omit<PageRevision, "data" | "seo"> => revision !== null).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getRevision(pageId: string, revisionId: string): Promise<PageRevision | null> {
  try {
    const parsed: unknown = JSON.parse(await readFile(getRevisionFilePath(pageId, revisionId), "utf8"));
    if (!parsed || typeof parsed !== "object") return null;
    const revision = parsed as PageRevision;
    if (revision.pageId !== pageId || revision.id !== revisionId || !isPageData(revision.data)) return null;
    return { ...revision, seo: normalizePageSeo(revision.seo) };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function restoreRevision(pageId: string, revisionId: string): Promise<StoredPage | null> {
  const [page, revision] = await Promise.all([getPage(pageId), getRevision(pageId, revisionId)]);
  if (!page || !revision) return null;
  await createRevision(pageId, "Before restore");
  return writePage({ ...page, title: revision.title || page.title, description: revision.description ?? page.description, data: revision.data, seo: revision.seo, status: "draft", updatedAt: new Date().toISOString() });
}

export async function publishPage(pageId: string, input?: { title?: string; description?: string; data?: Record<string, unknown> }): Promise<StoredPage> {
  let page = await upsertPage(pageId, { ...input, status: "draft" });
  const revision = await createRevision(pageId, "Before publish");
  const now = new Date().toISOString();
  page = await writePage({ ...page, status: "published", publishedData: page.data, publishedSeo: normalizePageSeo(page.seo), publishedTitle: page.title, publishedDescription: page.description, publishedAt: now, publishedRevisionId: revision.id, updatedAt: now });
  return page;
}

export async function unpublishPage(pageId: string): Promise<StoredPage | null> {
  const page = await getPage(pageId);
  if (!page) return null;
  await createRevision(pageId, "Before unpublish");
  return writePage({ ...page, status: "draft", publishedData: undefined, publishedSeo: undefined, publishedAt: undefined, publishedRevisionId: undefined, publishedTitle: undefined, publishedDescription: undefined, updatedAt: new Date().toISOString() });
}

export async function createPreviewSnapshot(pageId: string, data?: Record<string, unknown>): Promise<PreviewSnapshot> {
  let page = await getPage(pageId);
  if (!page && data) page = await upsertPage(pageId, { data, status: "draft" });
  if (!page) throw new Error("Page not found.");
  if (data) {
    if (!isPageData(data)) throw new Error("Invalid page data.");
    page = await upsertPage(pageId, { data, status: "draft" });
  }
  const token = randomBytes(24).toString("hex");
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const snapshot: PreviewSnapshot = {
    token, pageId, title: page.title, description: page.description, slug: page.slug,
    data: page.data, seo: normalizePageSeo(page.seo), createdAt, expiresAt,
  };
  await writeJsonAtomic(getPreviewFilePath(token), snapshot);
  return snapshot;
}

export async function getPreviewSnapshot(token: string): Promise<PreviewSnapshot | null> {
  try {
    const parsed: unknown = JSON.parse(await readFile(getPreviewFilePath(token), "utf8"));
    if (!parsed || typeof parsed !== "object") return null;
    const snapshot = parsed as PreviewSnapshot;
    if (snapshot.token !== token || !isPageData(snapshot.data) || Date.parse(snapshot.expiresAt) <= Date.now()) return null;
    return { ...snapshot, seo: normalizePageSeo(snapshot.seo) };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function deletePage(id: string): Promise<boolean> {
  await ensureDirectory(pagesDirectory);
  try {
    await unlink(getPageFilePath(id));
    const revisionDir = getRevisionDirectory(id);
    const revisionEntries = await readdir(revisionDir, { withFileTypes: true }).catch(() => []);
    await Promise.all(revisionEntries.filter((entry) => entry.isFile()).map((entry) => unlink(path.join(revisionDir, entry.name)).catch(() => undefined)));
    const previewEntries = await readdir(previewsDirectory, { withFileTypes: true }).catch(() => []);
    await Promise.all(previewEntries.filter((entry) => entry.isFile() && entry.name.endsWith(".json")).map(async (entry) => {
      try {
        const filePath = path.join(previewsDirectory, entry.name);
        const preview = JSON.parse(await readFile(filePath, "utf8")) as PreviewSnapshot;
        if (preview.pageId === id) await unlink(filePath);
      } catch { /* Ignore malformed preview files during cleanup. */ }
    }));
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}
