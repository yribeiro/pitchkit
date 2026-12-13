import { DocsLayout } from "fumadocs-ui/layouts/docs";
import type { ReactNode } from "react";
import { narrativeTree } from "@/lib/docs-trees";
import { baseOptions } from "@/lib/layout.shared";

/**
 * The narrative docs. `/docs/api/*` has its own layout in `../api` with its own
 * tree (D25). Prefetch is off because every sidebar link that scrolled into
 * view fetched that page's whole RSC payload, each one counted as ISR reads.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout tree={narrativeTree()} sidebar={{ prefetch: false }} {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}
