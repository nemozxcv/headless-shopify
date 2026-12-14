import { notFound } from "next/navigation";
import { getPage } from "../../../../lib/page-store";
import { SeoClient } from "./SeoClient";

type PageProps = { params: Promise<{ pageId: string }> };
export const dynamic = "force-dynamic";

export default async function PageSeoPage({ params }: PageProps) {
  const { pageId } = await params;
  const page = await getPage(pageId);
  if (!page) notFound();
  return <SeoClient pageId={page.id} pageTitle={page.title} pageSlug={page.slug} initialSeo={page.seo} />;
}
