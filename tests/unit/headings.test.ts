import { describe, expect, test } from "bun:test";
import rehypeShiftHeadings from "../../src/lib/headings";

describe("rehypeShiftHeadings", () => {
  test("moves every heading down one level and leaves h6 and other tags alone", () => {
    const tag = (tagName: string) => ({ type: "element", tagName, children: [] });
    const tree = { type: "root", children: [tag("h1"), tag("h2"), tag("h5"), tag("h6"), tag("p")] };
    rehypeShiftHeadings()(tree);
    expect(tree.children.map((node) => node.tagName)).toEqual(["h2", "h3", "h6", "h6", "p"]);
  });
});
