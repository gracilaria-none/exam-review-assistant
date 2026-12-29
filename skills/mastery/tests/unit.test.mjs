import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { rows } from "./fixtures.ts";
test("recent five weighted, lifetime counts, untouched points and coverage", () => {
  const data = {
    count: 2,
    studyId: "a",
    attempts: [
      ...rows,
      { ...rows[5], studyId: "b" },
      { ...rows[5], pointIndex: 1, correct: null },
    ],
  };
  const report = skill.run(data);
  assert.equal(report.points[0].score, 53);
  assert.equal(report.points[0].wrong, 4);
  assert.equal(report.points[0].right, 2);
  assert.equal(report.points[1].score, null);
  assert.deepEqual(
    [report.overall, report.coverage, report.tested],
    [27, 50, 1],
  );
  assert.equal(skill.run({ ...data, weights: [1] }).points[0].score, 100);
  assert.throws(() => skill.run({ ...data, weights: [0] }), RangeError);
});
test("normalizes partial history and distinguishes a wrong answer from untested", () => {
  const input = { studyId: "a", count: 1, attempts: rows.slice(-2) };
  assert.equal(skill.run(input).overall, 56);
  assert.equal(
    skill.run({ ...input, attempts: rows.slice(0, 1) }).points[0].score,
    0,
  );
  assert.equal(skill.run({ ...input, count: 0 }).overall, 0);
});
