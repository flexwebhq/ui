// Accessibility check of every story in every palette of the theme registry: each family in light and dark, plus its
// variants (issue #2, S3). Flexweb, the default family, runs in both demo languages; the other families in `es`, since
// the language does not change colors.
//
// Serves a static Storybook build (default `storybook-static/`), opens each story in headless Chromium with the
// toolbar globals in the URL, waits until the theme, mode and variant are applied, and runs axe-core against WCAG 2.2
// A/AA rules. Exits 1 on any violation and writes the full result to a11y-report/report-<families>.json.
//
// Usage: npm run build-storybook && npm run test:a11y [-- --dir storybook-static] [-- --theme <id>[,<id>…]]
// `--theme` limits the run to some families (CI runs one job per family, see .github/workflows/ci.yml).
// Needs Playwright's Chromium (`npx playwright install --with-deps --only-shell chromium`). On a host without its
// system libraries, run it in the Playwright image instead (see STORYBOOK-DOKPLOY.md).

import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { parseArgs } from "node:util";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";
import { palettes, registry } from "./lib/tokens.mjs";

/* global window, document -- used inside page.waitForFunction callbacks, which run in the browser */

const { values } = parseArgs({ options: { dir: { type: "string", default: "storybook-static" }, theme: { type: "string" } } });
const root = resolve(values.dir);

// Every palette of the registry (src/styles/themes/themes.json); the toolbar globals and the <html> attributes use the
// same values (`theme` -> data-theme, `mode` -> data-mode, `variant` -> data-variant, absent for a mode's default).
const families = registry();
const wanted = values.theme?.split(",").map((id) => id.trim()) ?? families.map((family) => family.id);
const unknown = wanted.filter((id) => !families.some((family) => family.id === id));
if (unknown.length) throw new Error(`unknown theme family: ${unknown.join(", ")}`);
const DEFAULT_FAMILY = families[0].id;
const THEMES = palettes(families.filter((family) => wanted.includes(family.id))).map((item) => ({
  theme: item.family.id,
  mode: item.mode,
  variant: item.isDefault ? undefined : item.palette.id,
  label: item.key,
  locales: item.family.id === DEFAULT_FAMILY ? ["es", "en"] : ["es"],
}));
// One extra combination, Flexweb light only: every toolbar extra on at once (RTL, 200 % text, reduced motion, compact
// density, forced colors) so a story that breaks under any of them fails in CI.
const EXTRAS = { dir: "rtl", textSize: "200", motion: "reduce", density: "compact", forcedColors: "active" };
if (wanted.includes(DEFAULT_FAMILY)) THEMES.push({ theme: DEFAULT_FAMILY, mode: "light", label: `${DEFAULT_FAMILY}/light/light+extras`, locales: ["es"], extras: EXTRAS });
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

const server = createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  const file = join(root, path.endsWith("/") ? `${path}index.html` : path);
  try {
    const body = await readFile(file);
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}`;

const index = JSON.parse(await readFile(join(root, "index.json"), "utf8"));
const stories = Object.values(index.entries).filter((entry) => entry.type === "story");
if (stories.length === 0) throw new Error(`no stories in ${root}/index.json`);

const browser = await chromium.launch();
const context = await browser.newContext({ reducedMotion: "reduce" });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));

// The a11y addon runs its own axe pass after each render and shares the page's `window.axe`; wait until it is idle.
async function analyze(target) {
  for (let attempt = 1; ; attempt++) {
    await target.waitForFunction(() => window.axe && !window.axe._running, null, { timeout: 15_000 });
    try {
      return await new AxeBuilder({ page: target }).include("#storybook-root").withTags(WCAG_TAGS).analyze();
    } catch (error) {
      if (attempt >= 5 || !String(error).includes("Axe is already running")) throw error;
      await target.waitForTimeout(200);
    }
  }
}

const results = [];
let failed = 0;
for (const story of stories) {
  for (const { theme, mode, variant, label, locales, extras } of THEMES) {
    for (const locale of locales) {
      const globals = [`theme:${theme}`, `mode:${mode}`, ...(variant ? [`variant:${variant}`] : []), `locale:${locale}`,
        ...Object.entries(extras ?? {}).map(([name, value]) => `${name}:${value}`)];
      const url = `${base}/iframe.html?id=${story.id}&viewMode=story&globals=${globals.join(";")}`;
      pageErrors.length = 0;
      await page.goto(url);
      // Rendered, themed and localized: the decorators set data-theme, data-mode, data-variant and lang on <html>.
      await page.waitForFunction(
        ([expectedTheme, expectedMode, expectedVariant, expectedLocale, expectedExtras]) =>
          document.documentElement.dataset.theme === expectedTheme &&
          document.documentElement.dataset.mode === expectedMode &&
          (document.documentElement.dataset.variant ?? null) === expectedVariant &&
          document.documentElement.lang === expectedLocale &&
          (!expectedExtras ||
            (document.documentElement.dir === expectedExtras.dir &&
              document.documentElement.dataset.textSize === expectedExtras.textSize &&
              document.documentElement.dataset.motion === expectedExtras.motion &&
              document.documentElement.dataset.density === expectedExtras.density &&
              document.documentElement.dataset.forcedColors === expectedExtras.forcedColors)) &&
          document.querySelector("#storybook-root")?.childElementCount > 0,
        [theme, mode, variant ?? null, locale, extras ?? null],
        { timeout: 15_000 },
      );
      // Closed <details> (such as the palettes of 00 Foundations/Themes) hide their content from axe: open them first.
      await page.evaluate(() => document.querySelectorAll("#storybook-root details").forEach((details) => (details.open = true)));
      const axe = await analyze(page);
      const errors = [...pageErrors];
      const ok = axe.violations.length === 0 && errors.length === 0;
      if (!ok) failed++;
      results.push({ id: story.id, title: `${story.title}/${story.name}`, theme, mode, variant, locale, violations: axe.violations, errors });
      const mark = ok ? "ok  " : "FAIL";
      console.log(`${mark} ${story.title}/${story.name} [${label}, ${locale}]`);
      for (const violation of axe.violations) {
        console.log(`     ${violation.id} (${violation.impact}): ${violation.help}`);
        for (const node of violation.nodes) console.log(`       ${node.target.join(" ")}: ${node.failureSummary?.split("\n").slice(1).join(" ")}`);
      }
      for (const error of errors) console.log(`     page error: ${error}`);
    }
  }
}

await browser.close();
server.close();
await mkdir("a11y-report", { recursive: true });
await writeFile(`a11y-report/report-${values.theme ? wanted.join("-") : "all"}.json`, JSON.stringify(results, null, 2));

const checks = results.length;
console.log(`\n${stories.length} stories × ${THEMES.length} palette(s) of ${wanted.join(", ")}: ${checks} checks, ${checks - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
