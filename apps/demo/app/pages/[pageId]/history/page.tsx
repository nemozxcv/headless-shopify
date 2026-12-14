import { notFound } from "next/navigation";
import { getPage } from "../../../../lib/page-store";
import { HistoryClient } from "./HistoryClient";

type PageProps = { params: Promise<{ pageId: string }> };

export const dynamic = "force-dynamic";

export default async function PageHistoryPage({ params }: PageProps) {
  const { pageId } = await params;
  const page = await getPage(pageId);
  if (!page) notFound();
  return <HistoryClient pageId={page.id} pageTitle={page.title} />;
}
