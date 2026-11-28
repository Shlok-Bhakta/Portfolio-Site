// Rehype plugin: the page's own <h1> is the post title, so headings written in
// a post move down one level ("# Section" renders as <h2>). That keeps one h1
// per page and an outline screen readers can navigate.

interface HastNode {
  type: string;
  tagName?: string;
  children?: HastNode[];
}

const SHIFTED: Record<string, string> = { h1: "h2", h2: "h3", h3: "h4", h4: "h5", h5: "h6" };

function walk(node: HastNode) {
  if (node.tagName && node.tagName in SHIFTED) node.tagName = SHIFTED[node.tagName];
  node.children?.forEach(walk);
}

export default function rehypeShiftHeadings() {
  return (tree: HastNode) => walk(tree);
}
