// Contrast of the color tokens of every palette in the registry: each theme family in light and dark mode, plus its
// variants (S3, S7, S8). Text pairs need WCAG AA (4.5:1); UI parts such as focus outlines need 3:1. Run with `npm test`.

import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BRAND_CSS, MODES, STYLES, TEXT_PAIRS, UI_PAIRS, contrast, declaredNames, paletteTokens, palettes, registry, systemDarkTokens } from "./lib/tokens.mjs";

const families = registry();
const items = palettes(families);
const themes = Object.fromEntries(items.map((item) => [item.key, paletteTokens(item)]));
const light = themes["flexweb/light/light"];
const dark = themes["flexweb/dark/dark"];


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

// Issue #2 (S1, S2): every family, its default light and dark palette first, then the variants of each mode.
const EXPECTED_FAMILIES = {
  flexweb: { light: ["light"], dark: ["dark"] },
  catppuccin: { light: ["latte"], dark: ["mocha", "frappe", "macchiato"] },
  nord: { light: ["snow-storm"], dark: ["polar-night"] },
  dracula: { light: ["alucard"], dark: ["dracula"] },
  "tokyo-night": { light: ["day"], dark: ["night", "storm", "moon"] },
  "rose-pine": { light: ["dawn"], dark: ["main", "moon"] },
  gruvbox: { light: ["medium", "hard", "soft"], dark: ["medium", "hard", "soft"] },
  solarized: { light: ["light"], dark: ["dark"] },
  one: { light: ["light"], dark: ["dark"] },
  kanagawa: { light: ["lotus"], dark: ["wave", "dragon"] },
  everforest: { light: ["light"], dark: ["dark"] },
  github: { light: ["light", "high-contrast"], dark: ["dark", "dimmed", "high-contrast"] },
};

test("the registry has every family of issue #2 with its default palettes first and its variants", () => {
  const actual = Object.fromEntries(
    families.map((family) => [family.id, Object.fromEntries(MODES.map((mode) => [mode, family.modes[mode].map((palette) => palette.id)]))]),
  );
  assert.deepEqual(actual, EXPECTED_FAMILIES);
});

test("every family records its license and upstream source; derived palettes are documented", () => {
  for (const family of families) {
    assert.match(family.license ?? "", /^(MIT|Apache-2\.0)( \/ (MIT|Apache-2\.0))?$/, `${family.id}: license`);
    assert.match(family.source ?? "", /^https:\/\//, `${family.id}: source`);
  }
  const nordLight = families.find((family) => family.id === "nord").modes.light[0];
  assert.ok(nordLight.derived, "Nord light is derived from Snow Storm (no official light theme)");
});

test("the generated theme files match scripts/themes/sources.mjs (node scripts/build-themes.mjs)", () => {
  execFileSync(process.execPath, [fileURLToPath(new URL("build-themes.mjs", import.meta.url)), "--check"], { stdio: "pipe" });
});

test("contrast reads hex and oklch colors", () => {
  assert.equal(contrast("#ffffff", "#000000"), 21);
  assert.ok(Math.abs(contrast("#ffffff", "oklch(0% 0 0)") - 21) < 1e-9);
  assert.ok(Math.abs(contrast("#767676", "#fff") - 4.54) < 0.01);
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

test("THIRD_PARTY_NOTICES.md credits the upstream source and license of every generated family", () => {
  const notices = readFileSync(new URL("../THIRD_PARTY_NOTICES.md", import.meta.url), "utf8");
  for (const family of families.slice(1)) {
    assert.ok(notices.includes(`- Source: ${family.source}`), `${family.id}: source ${family.source}`);
    for (const license of family.license.split(" / ")) assert.ok(notices.includes(`## ${license === "MIT" ? "MIT License" : "Apache License 2.0"}`), `${family.id}: ${license} text`);
  }
});
