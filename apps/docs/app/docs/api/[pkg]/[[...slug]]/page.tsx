import type { Metadata } from "next";
import { DocsPageView, docsPageMetadata } from "@/components/docs-page";
import { apiPages } from "@/lib/llms";

type Params = Promise<{ pkg: string; slug?: string[] }>;

/** The source slug for `/docs/api/<pkg>/<...slug>`. */
const fullSlug = ({ pkg, slug }: { pkg: string; slug?: string[] }) => ["api", pkg, ...(slug ?? [])];

export default async function Page(props: { params: Params }) {
  return <DocsPageView slug={fullSlug(await props.params)} />;
}

/** Every API page but `/docs/api` itself, which `../../(index)` renders. */
export function generateStaticParams() {
  return apiPages()
    .filter((page) => page.slugs.length >= 2)
    .map((page) => ({ pkg: page.slugs[1]!, slug: page.slugs.slice(2) }));
}

export async function generateMetadata(props: { params: Params }): Promise<Metadata> {
  return docsPageMetadata(fullSlug(await props.params));
}
