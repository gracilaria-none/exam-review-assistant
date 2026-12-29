import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { attempts } from "./fixtures.ts";
test("filters by lecture and knowledge, newest errors first, no self review counted", () => {
  const result = skill.run({ attempts, studyId: "a", wrongOnly: true });
  assert.deepEqual(
    result.items.map((x) => x.at),
    [3, 0],
  );
  assert.equal(result.right, 1);
  assert.equal(result.wrong, 2);
  assert.equal(skill.run({ attempts, studyId: "b" }).total, 0);
  assert.equal(skill.run({ attempts, pointIndex: 0, limit: 1 }).items[0].at, 2);
});
