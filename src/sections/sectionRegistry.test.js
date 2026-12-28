import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { NAVIGATION } from "../app/appState.js";

test("every navigable section has its own React section module", () => {
  const expected = NAVIGATION.flatMap((group) => group.sections);
  const directory = new URL(".", import.meta.url);
  const sectionFiles = readdirSync(directory).filter((file) => file.endsWith("Section.jsx"));
  const registry = readFileSync(new URL("./sectionRegistry.jsx", import.meta.url), "utf8");

  assert.equal(sectionFiles.length, expected.length);
  for (const section of expected) assert.ok(registry.includes(section), `${section} must be registered`);
});
