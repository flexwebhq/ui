// Contrast of the color tokens of every palette in the registry: each theme family in light and dark mode, plus its
// variants (S3, S7, S8). Text pairs need WCAG AA (4.5:1); UI parts such as focus outlines need 3:1. Run with `npm test`.

import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { BRAND_CSS, MODES, STYLES, contrast, declaredNames, paletteTokens, palettes, registry, systemDarkTokens } from "./lib/tokens.mjs";

const families = registry();
const items = palettes(families);
const themes = Object.fromEntries(items.map((item) => [item.key, paletteTokens(item)]));
const light = themes["flexweb/light/light"];
const dark = themes["flexweb/dark/dark"];

// Every text color on every background it is allowed on (design/system.md, "Contrast").
const TEXT_PAIRS = [
  ["ink", "page"],
  ["ink", "canvas"],
  ["ink", "surface"],
  ["ink", "inset"],
  ["ink", "field"],
  ["ink", "hover-2"],
  ["ink-2", "page"],
  ["ink-2", "canvas"],
  ["ink-2", "surface"],
  ["ink-2", "inset"],
  ["ink-2", "field"],
  ["ink-3", "page"],
  ["ink-3", "surface"],
  ["ink-3", "inset"],
  ["accent-ink", "page"],
  ["accent-ink", "canvas"],
  ["accent-ink", "surface"],
  ["accent-ink", "accent-bg"],
  ["on-accent", "accent-ink"],
  ["ok", "ok-bg"],
  ["bad", "bad-bg"],
  ["bad", "surface"],
  ["on-accent", "bad"],
];

// Non-text UI: the focus outline (accent-ink) against the backgrounds it is drawn on.
const UI_PAIRS = [
  ["accent-ink", "page"],
  ["accent-ink", "surface"],
  ["accent-ink", "field"],
];

test("the registry lists theme families, Flexweb first, each with a light and a dark palette", () => {
  assert.equal(families[0]?.id, "flexweb", "Flexweb is the default family (`:root` and scripts/a11y.mjs)");
  assert.equal(new Set(families.map((family) => family.id)).size, families.length);
  for (const family of families) {
    assert.ok(family.name && family.file, `${family.id}: name and file`);
    assert.deepEqual(Object.keys(family.modes).sort(), [...MODES].sort(), `${family.id}: modes are exactly light and dark`);
    for (const mode of MODES) {
      const ids = family.modes[mode].map((palette) => palette.id);
      assert.ok(ids.length > 0, `${family.id}: needs a default ${mode} palette`);
      assert.equal(new Set(ids).size, ids.length, `${family.id}/${mode}: unique palette ids`);
    }
  }
});

test("theme and mode are separate attributes: no stylesheet uses the old data-scheme", () => {
  const files = ["tokens.css", "brand.css", "globals.css", "themes/index.css", ...families.map((family) => `themes/${family.file}`)];
  for (const file of files) assert.ok(!readFileSync(new URL(file, STYLES), "utf8").includes("data-scheme"), file);
});

for (const { key: name } of items) {
  const tokens = themes[name];
  test(`${name}: defines exactly the semantic token set of Flexweb Light`, () => {
    assert.deepEqual(Object.keys(tokens).sort(), Object.keys(light).sort());
  });
  for (const [fg, bg] of TEXT_PAIRS) {
    test(`${name}: ${fg} on ${bg} meets AA text (4.5:1)`, () => {
      const ratio = contrast(tokens[fg], tokens[bg]);
      assert.ok(ratio >= 4.5, `${fg} on ${bg} in ${name} is ${ratio.toFixed(2)}:1`);
    });
  }
  for (const [fg, bg] of UI_PAIRS) {
    test(`${name}: ${fg} on ${bg} meets AA non-text (3:1)`, () => {
      const ratio = contrast(tokens[fg], tokens[bg]);
      assert.ok(ratio >= 3, `${fg} on ${bg} in ${name} is ${ratio.toFixed(2)}:1`);
    });
  }
}

test("raw accent fails as text in light, which is why accent-ink exists", () => {
  assert.ok(contrast(light.accent, light.page) < 4.5);
});

test("accent-ink equals accent in dark", () => {
  assert.equal(dark["accent-ink"], dark.accent);
});

test("the math matches the measured ratios in design/system.md", () => {
  assert.ok(Math.abs(contrast(light.ink, light.page) - 15.45) < 0.1);
  assert.ok(Math.abs(contrast(light.accent, light.page) - 3.46) < 0.1);
  assert.ok(Math.abs(contrast(dark["ink-2"], dark.page) - 7.45) < 0.1);
});

for (const family of families) {
  test(`${family.id}: the prefers-color-scheme dark block (no data-mode) equals its default dark palette`, () => {
    assert.deepEqual(systemDarkTokens(family), themes[`${family.id}/dark/${family.modes.dark[0].id}`]);
  });
}

test("the brand layer overrides only accent and accent-ink", () => {
  const names = declaredNames(readFileSync(BRAND_CSS, "utf8"));
  assert.deepEqual(names.sort(), ["--accent", "--accent-ink"]);
});
