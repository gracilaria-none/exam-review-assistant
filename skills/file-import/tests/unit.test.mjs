import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { text, file } from "./fixtures.ts";
test("file-import validates before reading bytes", async () => {
  const data = await skill.run(file);
  assert.equal(data.ext, "md");
  assert.equal(new TextDecoder().decode(data.bytes), text);
  await assert.rejects(skill.run(new File(["text"], "photo.jpg")), /暂不支持/);
  await assert.rejects(
    skill.run({ name: "huge.pdf", size: 21 * 1024 * 1024 }),
    /20 MB/,
  );
});
