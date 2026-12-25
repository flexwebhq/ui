// Smoke check of the built Storybook Manager UI (the sidebar and toolbar shell, `index.html`), not only the preview
// iframe the a11y run opens. Custom manager code (.storybook/manager.tsx: the Variant tool) and toolbar globals run here,
// and a crash there only shows the Manager's "Something went wrong" error page.
//
// Serves a static build (default `storybook-static/`), opens the manager on a story with headless Chromium in a few
// toolbar states (default, a family with variants in each mode, URL globals for every accessibility mode), and fails
// on any page error, console error, the manager error page, or a missing sidebar.
//
// Usage: npm run build-storybook && npm run test:manager [-- --dir storybook-static]
// Needs Playwright's Chromium; on a host without its system libraries run it in the Playwright image (see
// STORYBOOK-DOKPLOY.md).

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { registry } from "./lib/tokens.mjs";

/* global document -- used inside page.waitForFunction callbacks, which run in the browser */

const { values } = parseArgs({ options: { dir: { type: "string", default: "storybook-static" }, url: { type: "string" } } });
const root = resolve(values.dir);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

let server;
let base = values.url?.replace(/\/$/, "");
if (!base) {
  server = createServer(async (request, response) => {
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
  base = `http://127.0.0.1:${server.address().port}`;
}

// The first story of the index, and a family that shows the Variant tool in both modes when the registry has one.
const index = await (await fetch(`${base}/index.json`)).json();
const story = Object.values(index.entries).find((entry) => entry.type === "story");
if (!story) throw new Error("no story in index.json");
const families = registry();
const multi = families.find((family) => family.modes.dark.length > 1) ?? families[0];
const STATES = [
  { label: "default", globals: "" },
  { label: `${multi.id} light`, globals: `theme:${multi.id};mode:light` },
  { label: `${multi.id} dark`, globals: `theme:${multi.id};mode:dark` },
  { label: `${multi.id} dark variant`, globals: `theme:${multi.id};mode:dark;variant:${multi.modes.dark.at(-1).id}` },
  { label: "accessibility modes", globals: "dir:rtl;textSize:200;motion:reduce;density:compact;forcedColors:active;locale:en" },
];

const browser = await chromium.launch();
let failed = 0;
for (const state of STATES) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  const url = `${base}/index.html?path=/story/${story.id}${state.globals ? `&globals=${state.globals}` : ""}`;
  await page.goto(url, { waitUntil: "load" });
  try {
    // The manager is up when the sidebar lists the story.
    await page.waitForFunction((id) => document.querySelector(`[data-item-id="${id}"]`), story.id, { timeout: 20000 });
  } catch {
    errors.push("manager did not render the sidebar within 20 s");
  }
  await page.waitForTimeout(1000);
  const body = await page.evaluate(() => document.body.innerText);
  if (/Something went wrong/i.test(body)) errors.push(`manager error page: ${body.slice(0, 300).replace(/\s+/g, " ")}`);
  if (errors.length) {
    failed += 1;
    console.log(`FAIL ${state.label}\n  ${errors.join("\n  ")}`);
  } else {
    console.log(`ok   ${state.label}`);
  }
  await page.close();
}
await browser.close();
server?.close();
console.log(`${STATES.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
