import type { Folder, Item, Node, Root } from "fumadocs-core/page-tree";
import { isApiPage } from "./llms";
import { source } from "./source";

/**
 * The sidebars the docs are split into (D25).
 *
 * Fumadocs serialises the whole `tree` a layout receives into every page that
 * layout renders, HTML and RSC payload alike. The full tree has ~680 links, 637
 * of them generated API pages, so with one shared tree each narrative page
 * shipped ~300 KB of sidebar for ~10 KB of content. On Vercel every
 * prerendered page is read from the ISR cache at 8 KB per read unit, so that
 * sidebar alone pushed the site past the Hobby plan's ISR read limit.
 *
 * So each layout gets only the part of the tree its pages need: the narrative
 * docs get everything but the API reference, the API index gets one link per
 * package, and each package's pages get that package alone. All are derived
 * from `source.pageTree`, so sidebar order still comes from `meta.json`.
 */

const API_URL = "/docs/api";

/**
 * The first page under a node. The generated `meta.json` files list `index` as
 * an ordinary child, so `folder.index` is unset and can't be relied on.
 */
function firstPage(node: Node): Item | undefined {
  if (node.type === "page") return node;
  if (node.type !== "folder") return undefined;
  if (node.index) return node.index;
  for (const child of node.children) {
    const page = firstPage(child);
    if (page) return page;
  }
  return undefined;
}

const isApiFolder = (node: Node): node is Folder => {
  const page = node.type === "folder" ? firstPage(node) : undefined;
  return page !== undefined && isApiPage(page);
};

function apiFolder(): Folder {
  const folder = source.pageTree.children.find(isApiFolder);
  if (!folder) throw new Error("docs-trees: no API reference folder in the page tree");
  return folder;
}

/** The URL segment a package folder lives under, e.g. `core` for `/docs/api/core`. */
const packageOf = (node: Node) =>
  firstPage(node)
    ?.url.slice(API_URL.length + 1)
    .split("/")[0];

const packageFolders = () =>
  apiFolder().children.filter((node): node is Folder => node.type === "folder");

const backToDocs: Node = { type: "page", name: "← Back to the docs", url: "/docs" };

/** Everything but the API reference, which collapses to a single link. */
export const narrativeTree = (): Root => {
  const api = apiFolder();
  return {
    ...source.pageTree,
    children: source.pageTree.children.map((node) =>
      node === api ? { type: "page", name: api.name, url: API_URL } : node,
    ),
  };
};

/** `/docs/api` itself: the index page, then one link per package. */
export const apiIndexTree = (): Root => {
  const api = apiFolder();
  return {
    ...source.pageTree,
    children: [
      backToDocs,
      { type: "separator" },
      {
        ...api,
        defaultOpen: true,
        children: api.children.map((node) =>
          node.type === "folder"
            ? { type: "page", name: node.name, url: firstPage(node)!.url }
            : node,
        ),
      },
    ],
  };
};

/** One package's reference, or undefined if `pkg` names no package. */
export const apiPackageTree = (pkg: string): Root | undefined => {
  const folder = packageFolders().find((node) => packageOf(node) === pkg);
  if (!folder) return undefined;
  return {
    ...source.pageTree,
    children: [
      backToDocs,
      { type: "page", name: "API Reference", url: API_URL },
      { type: "separator" },
      { ...folder, defaultOpen: true },
    ],
  };
};
