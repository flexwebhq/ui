// The CI a11y matrix runs one job per theme family; it must list exactly the families of the registry (issue #2, S3).

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { registry } from "./lib/tokens.mjs";

test("the CI a11y matrix lists every theme family of the registry, in order", () => {
  const workflow = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  const match = /^\s+theme: \[([^\]]+)\]$/m.exec(workflow);
  assert.ok(match, "matrix.theme not found in .github/workflows/ci.yml");
  assert.deepEqual(
    match[1].split(",").map((id) => id.trim()),
    registry().map((family) => family.id),
  );
});

test("the CI gate job is named 'CI gate', always runs and needs every other job", () => {
  const workflow = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  const jobs = [...workflow.slice(workflow.indexOf("\njobs:")).matchAll(/^ {2}([\w-]+):$/gm)].map(([, id]) => id);
  const gate = workflow.slice(workflow.indexOf("\n  gate:"));
  assert.match(gate, /^ {4}name: CI gate$/m);
  assert.match(gate, /^ {4}if: always\(\)$/m);
  const needs = /^ {4}needs: \[([^\]]+)\]$/m.exec(gate)?.[1].split(",").map((id) => id.trim());
  assert.deepEqual(needs, jobs.filter((id) => id !== "gate"));
});
