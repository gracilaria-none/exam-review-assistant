import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { pdfText } from "./fixtures.ts";
test("knowledge joins PDF line wraps without losing Chinese characters or mutating original text", () => {
  const text = pdfText;
  const source = [{ text, loc: "第 1 页" }];
  const result = skill.run({
    sections: source,
    file: "lecture.PDF",
  });
  assert.equal(result.groups[0].points[0].detail, text.replace("\n", ""));
  assert.equal(source[0].text, text);
});
