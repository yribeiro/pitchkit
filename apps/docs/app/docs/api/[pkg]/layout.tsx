import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { apiPackageTree } from "@/lib/docs-trees";
import { baseOptions } from "@/lib/layout.shared";

/**
 * One package's API reference, with only that package in the sidebar (D25).
 * `data-providers` alone has ~370 pages; the three packages together are 637.
 */
export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ pkg: string }>;
}) {
  const tree = apiPackageTree((await params).pkg);
  if (!tree) notFound();

  return (
    <DocsLayout tree={tree} sidebar={{ prefetch: false }} {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}
