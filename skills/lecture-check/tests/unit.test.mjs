import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { sections } from "./fixtures.ts";
test("lecture-check distinguishes unrelated material from ambiguous notes", () => {
  assert.equal(skill.run(sections), "lecture");
  assert.equal(skill.run([{ text: "课后作业和评分标准" }]), "rejected");
  assert.equal(skill.run([{ text: "很短的片段" }]), "uncertain");
});
