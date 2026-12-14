import "@/core/styles.css";
import "@puckeditor/plugin-ai/styles.css";
import "@puckeditor/plugin-auth/styles.css";

import { getPuckIdentity } from "@puckeditor/cloud-client";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getPreviewSnapshot } from "../../../lib/page-store";
import Client from "../../[...puckPath]/client";
import type { UserData } from "../../../config/types";

type RouteContext = { params: Promise<{ token: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: RouteContext): Promise<Metadata> {
  const { token } = await params;
  const preview = await getPreviewSnapshot(token);
  if (!preview) return { title: "Preview unavailable", robots: { index: false, follow: false } };
  return {
    title: preview.seo.metaTitle || `${preview.title} — Preview`,
    description: preview.seo.metaDescription || preview.description || undefined,
    robots: { index: false, follow: false },
  };
}

export default async function PreviewPage({ params }: RouteContext) {
  const { token } = await params;
  const preview = await getPreviewSnapshot(token);
  if (!preview) notFound();
  const identity = await getPuckIdentity(await headers());
  return (
    <Client
      isEdit={false}
      path={`/${preview.slug}`}
      identity={identity}
      savedData={preview.data as unknown as Partial<UserData>}
      savedPageTitle={preview.title}
      savedPageStatus="draft"
    />
  );
}
