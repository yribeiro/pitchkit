import type { Metadata } from "next";
import { DocsPageView, docsPageMetadata } from "@/components/docs-page";

export default function Page() {
  return <DocsPageView slug={["api"]} />;
}

export function generateMetadata(): Metadata {
  return docsPageMetadata(["api"]);
}
