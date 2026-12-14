import "@/core/styles.css";
import "@puckeditor/plugin-ai/styles.css";
import "@puckeditor/plugin-auth/styles.css";

import { getPuckIdentity } from "@puckeditor/cloud-client";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import resolvePuckPath from "../../lib/resolve-puck-path";
import { getPage, getPageBySlug, normalizePageSeo, pageIdFromPath } from "../../lib/page-store";
import Client from "./client";
import type { UserData } from "../../config/types";

export const dynamic = "force-dynamic";

function normalizePath(value: string): string {
  return value.replace(/^\/+|\/+$/g, "");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ puckPath: string[] }>;
}): Promise<Metadata> {
  const { puckPath = [] } = await params;
  const { isEdit, path } = resolvePuckPath(puckPath);
  if (isEdit) return { title: `Editing: ${path}`, robots: { index: false, follow: false } };

  const page = await getPageBySlug(path);
  if (!page?.publishedData) return { title: page?.title || "", robots: { index: false, follow: false } };
  const seo = normalizePageSeo(page.publishedSeo || page.seo);
  const title = seo.metaTitle || page.publishedTitle || page.title;
  const description = seo.metaDescription || page.publishedDescription || page.description || undefined;
  return {
    title,
    description,
    alternates: seo?.canonicalUrl ? { canonical: seo.canonicalUrl } : undefined,
    robots: seo?.noIndex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: seo?.openGraphTitle || title,
      description: seo?.openGraphDescription || description,
      images: seo?.openGraphImage ? [seo.openGraphImage] : undefined,
      type: "website",
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ puckPath: string[] }>;
}) {
  const { puckPath = [] } = await params;
  const { isEdit, path } = resolvePuckPath(puckPath);
  const identity = await getPuckIdentity(await headers());

  if (isEdit) {
    const page = await getPage(pageIdFromPath(path));
    return (
      <Client
        isEdit
        path={path}
        identity={identity}
        savedData={page?.data as unknown as Partial<UserData>}
        savedPageTitle={page?.title}
        savedPageStatus={page?.status}
        hasPublishedVersion={Boolean(page?.publishedData)}
      />
    );
  }

  const page = await getPageBySlug(normalizePath(path));
  if (!page?.publishedData) notFound();
  const publishedData = page.publishedData;
  return (
    <Client
      isEdit={false}
      path={path}
      identity={identity}
      savedData={publishedData as unknown as Partial<UserData> | undefined}
      savedPageTitle={page?.title}
      savedPageStatus={page?.status}
      hasPublishedVersion={Boolean(page?.publishedData)}
    />
  );
}
