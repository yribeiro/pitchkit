import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocsPageView, docsPageMetadata } from "@/components/docs-page";
import { isApiPage } from "@/lib/llms";
import { source } from "@/lib/source";

/** Every docs page except the API reference, which is routed by `../../api` (D25). */
export default async function Page(props: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await props.params;
  if (slug?.[0] === "api") notFound();
  return <DocsPageView slug={slug} />;
}

export function generateStaticParams() {
  return source
    .getPages()
    .filter((page) => !isApiPage(page))
    .map((page) => ({ slug: page.slugs }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  return docsPageMetadata(slug);
}
