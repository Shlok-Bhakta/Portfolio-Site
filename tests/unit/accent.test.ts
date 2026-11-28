import { describe, expect, test } from "bun:test";
import { ACCENTS, isAccentName, nextAccent, type AccentName } from "../../src/lib/accent";

describe("accent", () => {
  test("recognises only known accent names", () => {
    expect(isAccentName("peach")).toBe(true);
    expect(isAccentName("chartreuse")).toBe(false);
    expect(isAccentName(undefined)).toBe(false);
  });

  test("cycles through every accent and wraps around", () => {
    const names = Object.keys(ACCENTS) as AccentName[];
    let current: AccentName = names[0];
    const seen: AccentName[] = [current];
    for (let i = 1; i < names.length; i++) {
      current = nextAccent(current);
      seen.push(current);
    }
    expect(seen).toEqual(names);
    expect(nextAccent(current)).toBe(names[0]);
    expect(nextAccent("nope")).toBe(names[0]);
  });

  test("every accent is a hex color", () => {
    for (const hex of Object.values(ACCENTS)) {
      expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
