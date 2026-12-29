import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { study } from "./fixtures.ts";
test("history deduplicates, caps records, deletes and handles storage failure", () => {
  let raw = "broken";
  const storage = {
    getItem: () => raw,
    setItem: (_, v) => {
      raw = v;
    },
  };
  const call = (input) => skill.run({ ...input, storage });
  let { items } = call({ kind: "load" });
  assert.deepEqual(items, []);
  for (let i = 0; i < 10; i++)
    items = call({
      kind: "save",
      study: { ...study, id: String(i) },
      items,
    }).items;
  assert.equal(items.length, 8);
  items = call({ kind: "save", study: { ...study, id: "6" }, items }).items;
  assert.deepEqual(
    items.map((s) => s.id),
    ["6", "9", "8", "7", "5", "4", "3", "2"],
  );
  items = call({ kind: "delete", items, id: "6" }).items;
  assert.deepEqual(call({ kind: "load" }).items, items);
  storage.setItem = () => {
    throw Error("full");
  };
  assert.match(call({ kind: "save", study, items }).warning, /无法保存/);
});
