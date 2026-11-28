import wordLinks from "../data/wordlinks.json";

// Rehype plugin: turns known tech names in prose ("Svelte", "Docker", ...)
// into links to their homepage. Each link carries its brand colour (or a
// two-stop gradient written "a|b") as --word, a CSS gradient that blog.css
// draws as the underline and fills the text with on hover.
// The word list lives in src/data/wordlinks.json.

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

type WordLinks = Record<string, { color: string; href: string }>;

const SKIP = new Set(["a", "code", "pre", "script", "style", "video", "svg"]);

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function wordPaint(color: string) {
  const [from, to = from] = color.split("|");
  return `linear-gradient(to right, ${from}, ${to})`;
}

export function linkWords(text: string, words: WordLinks): HastNode[] {
  const keys = Object.keys(words).sort((a, b) => b.length - a.length);
  if (!keys.length) return [{ type: "text", value: text }];
  const pattern = new RegExp(`(${keys.map(escape).join("|")})`, "gi");
  const parts: HastNode[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const { color, href } = words[match[0].toLowerCase()];
    if (match.index > last) parts.push({ type: "text", value: text.slice(last, match.index) });
    parts.push({
      type: "element",
      tagName: "a",
      properties: { href, target: "_blank", rel: "noopener", className: ["word-link"], style: `--word: ${wordPaint(color)}` },
      children: [{ type: "text", value: match[0] }],
    });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}

function walk(node: HastNode, words: WordLinks) {
  if (!node.children || (node.tagName && SKIP.has(node.tagName))) return;
  node.children = node.children.flatMap((child) => {
    if (child.type === "text" && child.value) return linkWords(child.value, words);
    walk(child, words);
    return [child];
  });
}

export default function rehypeWordLinks(words: WordLinks = wordLinks) {
  return (tree: HastNode) => walk(tree, words);
}
