// Contrast of the color tokens in both themes (S3). Text pairs need WCAG AA (4.5:1); UI parts such as focus
// outlines need 3:1. Run with `npm test`.

import assert from "node:assert/strict";
import { test } from "node:test";
import { contrast, themes } from "./lib/tokens.mjs";

const { light, dark, darkMedia } = themes();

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

for (const [name, tokens] of Object.entries({ light, dark })) {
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

test("both themes define the same tokens", () => {
  assert.deepEqual(Object.keys(dark).sort(), Object.keys(light).sort());
});

test("the prefers-color-scheme dark block equals the data-theme dark block", () => {
  assert.deepEqual(darkMedia, dark);
});
