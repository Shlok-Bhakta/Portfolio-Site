import { describe, expect, test } from "bun:test";
import wordLinks from "../../src/data/wordlinks.json";
import rehypeWordLinks, { linkWords, wordPaint } from "../../src/lib/wordlinks";

const words = {
  astro: { color: "#D93339|#EF41FA", href: "https://astro.build/" },
  "astro js": { color: "#D93339|#EF41FA", href: "https://astro.build/" },
  docker: { color: "#1D63ED", href: "https://www.docker.com/" },
};

describe("linkWords", () => {
  test("links known words and keeps the original casing", () => {
    const parts = linkWords("I run Docker at home", words);
    expect(parts.map((part) => part.type)).toEqual(["text", "element", "text"]);
    expect(parts[1].properties?.href).toBe("https://www.docker.com/");
    expect(parts[1].children?.[0].value).toBe("Docker");
  });

  test("prefers the longest phrase", () => {
    const [link] = linkWords("Astro JS", words);
    expect(link.children?.[0].value).toBe("Astro JS");
  });

  test("leaves text without known words alone", () => {
    expect(linkWords("nothing here", words)).toEqual([{ type: "text", value: "nothing here" }]);
  });
});

describe("wordPaint", () => {
  test("turns one colour or a pair into a gradient", () => {
    expect(wordPaint("#1D63ED")).toBe("linear-gradient(to right, #1D63ED, #1D63ED)");
    expect(wordPaint("#D93339|#EF41FA")).toBe("linear-gradient(to right, #D93339, #EF41FA)");
  });
});

describe("rehypeWordLinks", () => {
  test("skips code and existing links", () => {
    const text = (value: string) => ({ type: "text", value });
    const element = (tagName: string, value: string) => ({ type: "element", tagName, children: [text(value)] });
    const tree = { type: "root", children: [element("p", "docker"), element("code", "docker"), element("a", "docker")] };
    rehypeWordLinks(words)(tree);
    const [paragraph, code, link] = tree.children;
    expect((paragraph.children[0] as { tagName?: string }).tagName).toBe("a");
    expect(code.children[0].type).toBe("text");
    expect(link.children[0].type).toBe("text");
  });
});

describe("wordlinks.json", () => {
  test("keys are lowercase and every entry has a colour and a valid link", () => {
    for (const [word, { color, href }] of Object.entries(wordLinks)) {
      expect(word).toBe(word.toLowerCase());
      for (const stop of color.split("|")) expect(stop).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(() => new URL(href)).not.toThrow();
    }
  });
});
