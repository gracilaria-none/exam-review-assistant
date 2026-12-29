import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { groups, quiz } from "./fixtures.ts";
test("invalid AI citations discard their questions and remap following indices", () => {
  const result = skill.run({ groups, quiz, retainedSources: new Set([0, 2]) });
  assert.deepEqual(
    result.quiz.map((q) => [q.pointIndex, q.answer]),
    [
      [0, 0],
      [1, 2],
    ],
  );
  assert.equal(result.groups[0].points[1].name, "C");
  assert.equal(quiz[2].pointIndex, 2);
});
test("only unique legacy matches get credit", () => {
  const legacy = { ...quiz[1], pointIndex: undefined };
  assert.equal(skill.run({ groups, quiz: [legacy] }).quiz[0].pointIndex, 1);
  assert.equal(
    skill.run({ groups: [...groups, ...groups], quiz: [legacy] }).quiz[0]
      .pointIndex,
    undefined,
  );
});
