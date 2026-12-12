// Accessibility check of every story in light and dark (S2), and in both demo languages.
//
// Serves a static Storybook build (default `storybook-static/`), opens each story in headless Chromium with the
// toolbar globals in the URL, waits until the theme is applied, and runs axe-core against WCAG 2.2 A/AA rules.
// Exits 1 on any violation and writes the full result to a11y-report/report.json.
//
// Usage: npm run build-storybook && npm run test:a11y [-- --dir storybook-static]
// Needs Playwright's Chromium (`npx playwright install --with-deps --only-shell chromium`). On a host without its
// system libraries, run it in the Playwright image instead (see STORYBOOK-DOKPLOY.md).

import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { parseArgs } from "node:util";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

/* global window, document -- used inside page.waitForFunction callbacks, which run in the browser */

const { values } = parseArgs({ options: { dir: { type: "string", default: "storybook-static" } } });
const root = resolve(values.dir);

// Every theme in the registry (src/styles/themes/themes.json); the toolbar global is the label, the page gets the id.
const THEMES = JSON.parse(await readFile(resolve("src/styles/themes/themes.json"), "utf8")).map((entry) => ({
  id: entry.id,
  label: `${entry.family} ${entry.variant}`,
}));
const LOCALES = ["es", "en"];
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
  for (const { id: theme, label } of THEMES) {
    for (const locale of LOCALES) {
      const url = `${base}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${encodeURIComponent(label)};locale:${locale}`;
      pageErrors.length = 0;
      await page.goto(url);
      // Rendered, themed and localized: the decorators set data-theme and lang on <html>.
      await page.waitForFunction(
        ([expectedTheme, expectedLocale]) =>
          document.documentElement.dataset.theme === expectedTheme &&
          document.documentElement.lang === expectedLocale &&
          document.querySelector("#storybook-root")?.childElementCount > 0,
        [theme, locale],
        { timeout: 15_000 },
      );
      const axe = await analyze(page);
      const errors = [...pageErrors];
      const ok = axe.violations.length === 0 && errors.length === 0;
      if (!ok) failed++;
      results.push({ id: story.id, title: `${story.title}/${story.name}`, theme, locale, violations: axe.violations, errors });
      const mark = ok ? "ok  " : "FAIL";
      console.log(`${mark} ${story.title}/${story.name} [${theme}, ${locale}]`);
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
await writeFile("a11y-report/report.json", JSON.stringify(results, null, 2));

const checks = results.length;
console.log(`\n${stories.length} stories × ${THEMES.length} themes × ${LOCALES.length} languages: ${checks - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
