import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { quiz, self } from "./fixtures.ts";
test("quiz-grading lock choices, exclude self assessment and validate options", () => {
  const items = [quiz[0], self];
  const choice = { question: 0, option: quiz[0].answer };
  const first = skill.run({ quiz: items, answers: [], choice });
  assert.equal(first.summary, "答对 1 / 1 题");
  const second = skill.run({
    quiz: items,
    answers: first.answers,
    choice: { ...choice, option: (choice.option + 1) % 4 },
  });
  assert.deepEqual(first, second);
  assert.throws(
    () =>
      skill.run({
        quiz: items,
        answers: [],
        choice: { ...choice, option: 7 },
      }),
    RangeError,
  );
});
