import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { extract, sampleText, questions } from "../lib/review.ts";

const sections = readFileSync(
  new URL("../samples/network.md", import.meta.url),
  "utf8",
)
  .trim()
  .split("\n")
  .map((text, i) => ({ loc: String(i + 1), text }));
test("keeps source positions and map order", () => {
  const result = extract(sections, "network.md");
  assert.deepEqual(
    result.groups.map((g) => g.name),
    ["传输层", "网络层"],
  );
  assert.deepEqual(
    result.groups.flatMap((g) => g.points.map((p) => p.source)),
    [2, 3, 5, 6],
  );
  for (const q of result.quiz) {
    assert.equal(new Set(q.options).size, q.options.length);
    assert.ok(q.reason.includes(q.options[q.answer]));
  }
});
test("rejects assignments and unrelated documents", () => {
  for (const text of [
    "课后作业：学习算法原理。请整理学习笔记，列出提交内容。",
    "明天早上记得去超市买点蔬菜和水果。",
    "发票号码：12345\n商品：课程讲义，算法原理和数学定理。",
  ]) {
    assert.equal(extract([{ text, loc: "1" }], "file.txt"), null);
  }
});
test("bounds long inputs while retaining the first and last source", () => {
  const data = sampleText(
    Array.from({ length: 2401 }, (_, i) => ({
      text: "学".repeat(100 + (i % 128)),
      loc: String(i),
    })),
  );
  assert.equal(data.length, 800);
  assert.equal(data.at(-1).source, 2400);
  assert.equal(data[0].source, 0);
  assert.ok(data.reduce((n, s) => n + s.text.length, 0) <= 48000);
});
test("a single point supports recall without fabricated distractors", () => {
  const q = questions([
    { name: "结构", points: [{ name: "栈", detail: "后进先出", source: 1 }] },
  ]);
  assert.equal(q.length, 1);
  assert.equal(q[0].options.length, 0);
});

test("retains final Chinese characters across PDF line breaks", () => {
  const text =
    "TCP 是面向连\n接的传输协议，通过序列号和确认机制确保通信双方的数据可靠传输。";
  const input = [{ loc: "第 1 页", text }];
  const result = extract(input, "网络课程.pdf");
  assert.equal(result.groups[0].points[0].detail, text.replace("\n", ""));
  assert.equal(input[0].text, text);
});
