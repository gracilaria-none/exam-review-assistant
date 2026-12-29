import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { lines } from "./fixtures.ts";
test("document-parser preserves nonempty line positions across empty lines", async () => {
  const bytes = new TextEncoder().encode(lines);
  assert.deepEqual(await skill.run({ name: "a.txt", ext: "txt", bytes }), [
    { loc: "第 1 行", text: "第一行" },
    { loc: "第 3 行", text: "第三行" },
  ]);
  await assert.rejects(
    skill.run({
      name: "a.txt",
      ext: "txt",
      bytes: new Uint8Array(),
    }),
    /未找到可读文字/,
  );
});
