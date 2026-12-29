import { test } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory } from "fake-indexeddb";
import { skill, snapshot, createStore } from "../index.ts";
import { study } from "./fixtures.ts";
test("IndexedDB persists immutable snapshots across sessions and deletes one study only", async () => {
  const factory = new IDBFactory();
  const call = (input) => skill.run({ ...input, store: createStore(factory) });
  const data = { study, chosen: 0, at: 1, index: 0 };
  const a = snapshot(data);
  assert.equal(a.correct, false);
  assert.equal(a.pointName, "求和");
  assert.notEqual(a.question.options, study.quiz[0].options);
  for (const attempt of [
    a,
    a,
    snapshot({ ...data, study: { ...study, roundId: "two" }, chosen: 1 }),
    snapshot({ ...data, study: { ...study, id: "other" } }),
  ])
    await call({ kind: "save", attempt });
  const all = await call({ kind: "list" });
  assert.equal(all.length, 3);
  assert.equal(all.filter((a) => a.correct).length, 1);
  await call({ kind: "delete", studyId: study.id });
  assert.deepEqual(
    (await call({ kind: "list" })).map((x) => x.studyId),
    ["other"],
  );
});
test("self review is neutral, invalid options rejected, storage errors propagate", async () => {
  const input = { study, index: 0, at: 8, chosen: 0 };
  assert.equal(
    snapshot({
      ...input,
      study: { ...study, quiz: [{ ...study.quiz[0], options: [] }] },
    }).correct,
    null,
  );
  assert.throws(() => snapshot({ ...input, chosen: 9 }), RangeError);
  await assert.rejects(
    skill.run({
      kind: "list",
      store: {
        list() {
          throw Error("denied");
        },
      },
    }),
    /denied/,
  );
});
