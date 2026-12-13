import { DocsLayout } from "fumadocs-ui/layouts/docs";
import type { ReactNode } from "react";
import { apiIndexTree } from "@/lib/docs-trees";
import { baseOptions } from "@/lib/layout.shared";

/** `/docs/api`: one sidebar link per package; each package has its own layout in `../[pkg]` (D25). */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout tree={apiIndexTree()} sidebar={{ prefetch: false }} {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}
