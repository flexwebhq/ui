// Story conventions (AGENTS.md): every stories file is one component docs page (`tags: ["autodocs"]` plus
// `parameters.docs.description.component`), titled under the Atomic Design level of its folder, and never sets
// `globals` (that locks the toolbar). Run with `npm test`.

import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

const LEVELS = { atoms: "01 Atoms", molecules: "02 Molecules", organisms: "03 Organisms", templates: "04 Templates", pages: "05 Pages" };

const files = readdirSync("src", { recursive: true })
  .filter((file) => String(file).endsWith(".stories.tsx"))
  .map((file) => join("src", String(file)));

test("there are stories", () => assert.ok(files.length > 0));

for (const file of files) {
  const source = readFileSync(file, "utf8");
  const name = relative("src", file);
  test(`${name}: one autodocs page with a component description`, () => {
    assert.match(source, /tags:\s*\["autodocs"\]/);
    assert.match(source, /docs:\s*{\s*description:\s*{\s*component:/);
  });
  test(`${name}: never sets globals`, () => assert.doesNotMatch(source, /^\s*globals:/m));
  const level = name.match(/^components\/(\w+)\//)?.[1];
  if (level) {
    test(`${name}: titled under ${LEVELS[level]}`, () => assert.match(source, new RegExp(`title: "${LEVELS[level]}/`)));
  }
}

// One component, one docs page: every component in components/<level>/<Name>/<Name>.tsx has its stories file.
test("every component has stories", () => {
  const components = readdirSync("src/components", { recursive: true })
    .map(String)
    .filter((file) => /^\w+\/(\w+)\/\1\.tsx$/.test(file));
  assert.ok(components.length > 0);
  for (const component of components) {
    assert.ok(files.includes(join("src/components", component.replace(/\.tsx$/, ".stories.tsx"))), component);
  }
});
