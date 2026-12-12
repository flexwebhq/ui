// Accessibility modes (issue #2, S1 "Toolbar extras", S3): the `fw-modes` layer in src/styles/modes.css.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { STYLES, block, paletteTokens, palettes, registry } from "./lib/tokens.mjs";

const read = (name) => readFileSync(new URL(name, STYLES), "utf8");
const modes = read("modes.css");
const rem = (value) => Number.parseFloat(value);

test("text size modes scale the root font size to 125% and 200%", () => {
  assert.match(modes, /:root\[data-text-size="125"\]\s*\{[^}]*font-size:\s*125%/);
  assert.match(modes, /:root\[data-text-size="200"\]\s*\{[^}]*font-size:\s*200%/);
});

test("data-motion=reduce zeroes the motion duration and forces the reduced-motion overrides", () => {
  assert.equal(block(modes, ':root[data-motion="reduce"]')["duration"], "0s");
  for (const rule of ["animation-duration", "animation-iteration-count", "transition-duration", "scroll-behavior"]) {
    assert.match(modes, new RegExp(`\\[data-motion="reduce"\\][^{]*\\{[^}]*${rule}`), rule);
  }
});

test("compact density shrinks the spacing base", () => {
  const compact = block(modes, ':root[data-density="compact"]');
  assert.ok(rem(compact.space) < rem(/--space:\s*([^;]+);/.exec(read("tokens.css"))[1]));
});

test("forced colors mode overrides every semantic color token with system colors", () => {
  const forced = block(modes, ':root[data-forced-colors="active"]');
  const flexwebLight = palettes(registry()).find((palette) => palette.key === "flexweb/light/light");
  const names = Object.keys(paletteTokens(flexwebLight)).filter((name) => name !== "color-scheme");
  const SYSTEM = /^(Canvas|CanvasText|GrayText|LinkText)$/;
  for (const name of names) {
    assert.ok(name in forced, `--${name} declared`);
    if (name === "ring") assert.equal(forced[name], "0 0 0 1px CanvasText");
    else if (name === "shadow") assert.equal(forced[name], "none");
    else assert.match(forced[name], SYSTEM, `--${name}`);
  }
  // The theme layer declares the accent as --theme-accent*: override those too.
  assert.match(forced["theme-accent"], SYSTEM);
  assert.match(forced["theme-accent-ink"], SYSTEM);
  assert.equal(forced["ink-3"], "GrayText");
  assert.equal(forced["on-accent"], "Canvas");
});

test("globals.css imports modes.css in layer fw-modes after tailwindcss and declares it last", () => {
  const globals = read("globals.css");
  assert.doesNotMatch(globals.replace(/\/\*[\s\S]*?\*\//g, ""), /@layer[^;]*fw-modes\s*[,;]/, "fw-modes must first appear at its import");
  const tailwind = globals.indexOf('@import "tailwindcss"');
  const imported = globals.indexOf('@import "./modes.css" layer(fw-modes);');
  assert.ok(tailwind >= 0 && imported > tailwind);
});
