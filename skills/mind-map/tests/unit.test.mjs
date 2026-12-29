import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { groups } from "./fixtures.ts";
test("mind-map keeps stable flat indices across branches and marks progress", () => {
  const model = skill.run({ groups, checked: [2] });
  assert.equal(model.count, 4);
  assert.deepEqual(
    model.branches.flatMap((b) => b.points.map((p) => p.index)),
    [0, 1, 2, 3],
  );
  assert.equal(model.branches[1].points[0].done, true);
});
