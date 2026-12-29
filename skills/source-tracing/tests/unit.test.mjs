import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { sections } from "./fixtures.ts";
test("source-tracing rejects invalid positions", () => {
  assert.equal(skill.run({ sections, source: 2 }).loc, "第 3 行");
  for (const source of [-1, 999, 1.3])
    assert.equal(skill.run({ sections, source }), null);
});
