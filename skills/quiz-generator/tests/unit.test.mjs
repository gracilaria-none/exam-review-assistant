import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { groups } from "./fixtures.ts";
test("quiz-generator maps each local question including self review to a point", () => {
  const questions = skill.run(groups);
  assert.deepEqual(
    questions.map((q) => q.pointIndex),
    [0, 1],
  );
  assert.deepEqual(
    questions.map((q) => q.options[q.answer]),
    ["TCP", "UDP"],
  );
  assert.equal(
    skill.run([{ name: "单项", points: groups[0].points.slice(0, 1) }])[0]
      .options.length,
    0,
  );
});
