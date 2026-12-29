import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
import { skills, dispatch, createDispatcher } from "../core/registry.ts";
import { prepareStudy } from "../core/workflow.ts";
import { analyzeLecture, instructions } from "../services/deepseek.ts";

const text = readFileSync(
  new URL("../samples/network.md", import.meta.url),
  "utf8",
);
const file = new File([text], "network.MD");
const sections = text
  .trim()
  .split("\n")
  .map((text, i) => ({ loc: "第 " + (i + 1) + " 行", text }));
const groups = dispatch("knowledge", { sections, file: file.name }).groups;
const quiz = dispatch("quiz-generator", groups);
test("the registry exposes every skill exactly once with its own contract", async () => {
  const names = readdirSync(new URL("../skills/", import.meta.url), {
    withFileTypes: true,
  })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  assert.equal(names.length, 15);
  assert.deepEqual(Object.keys(skills).sort(), names);
  for (const id of names) {
    const mod = await import("../skills/" + id + "/index.ts");
    assert.equal(mod.skill, skills[id]);
    assert.equal(mod.skill.id, id);
    assert.equal(mod.config, mod.skill.config);
    assert.equal(typeof mod.skill.run, "function");
  }
});
test("an injected handler replaces one skill without changing the default workflow", async () => {
  const run = createDispatcher({ "quiz-generator": () => [quiz[1]] });
  const a = await prepareStudy({ file }, { ai: false, run });
  const b = await prepareStudy({ file }, { ai: false });
  assert.equal(a.study.quiz.length, 1);
  assert.equal(b.study.quiz.length, 4);
});
test("unavailable AI falls back, explicit rejection stops, and cancellation propagates", async () => {
  const offline = await prepareStudy(
    { file },
    { ai: true, fetch: async () => new Response(null, { status: 429 }) },
  );
  assert.equal(offline.study.method, "本地提取");
  assert.match(offline.notice, /额度/);
  await assert.rejects(
    prepareStudy(
      { file },
      { ai: true, fetch: async () => Response.json(null) },
    ),
    /暂不支持/,
  );
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    prepareStudy({ file }, { ai: false, signal: controller.signal }),
    { name: "AbortError" },
  );
});
test("AI composes the three prompts, drops invented citations and repairs missing quizzes", async () => {
  for (const id of ["lecture-check", "knowledge", "quiz-generator"]) {
    const { prompt } = await import("../skills/" + id + "/prompt.ts");
    assert(instructions.includes(prompt));
  }
  const fake = async (_url, init) => {
    assert.equal(JSON.parse(init.body).messages[0].content, instructions);
    const result = { lecture: true, title: "网络", groups, quiz: [] };
    return Response.json({
      choices: [{ message: { content: JSON.stringify(result) } }],
    });
  };
  const output = await analyzeLecture(
    [{ source: 2, text: sections[2].text }],
    "fixture",
    fake,
  );
  assert.equal(output.groups.length, 1);
  assert.equal(output.groups[0].points.length, 1);
  assert.equal(output.quiz.length, 1);
});

test("skill implementations do not import sibling modules or depend on the registry", () => {
  for (const id of Object.keys(skills)) {
    const dir = new URL("../skills/" + id + "/", import.meta.url);
    const files = readdirSync(dir, { recursive: true });
    assert(files.includes("tests/unit.test.mjs"));
    assert(files.includes("tests/fixtures.ts"));
    for (const file of files.filter((f) => /\.(tsx?|mjs)$/.test(f))) {
      const url = new URL(file, dir);
      const source = readFileSync(url, "utf8");
      for (const { fileName: path } of ts.preProcessFile(source, true, true)
        .importedFiles) {
        assert(!path.startsWith("@/"), id + " imports " + path);
        if (!path.startsWith(".")) continue;
        const target = new URL(path, url);
        if (target.href.startsWith(dir.href)) continue;
        assert(
          ["types", "skill", "files"].some(
            (name) =>
              target.href === new URL("../../core/" + name + ".ts", dir).href,
          ),
          id + "/" + file + " imports " + path,
        );
      }
    }
  }
});

test("AI question associations survive filtering and reach the right score and history", async () => {
  const response = {
    lecture: true,
    title: "网络",
    groups,
    quiz: [quiz[0], quiz[1]],
  };
  const result = await analyzeLecture(
    [{ source: 3, text: sections[3].text }],
    "fixture",
    async () =>
      Response.json({
        choices: [{ message: { content: JSON.stringify(response) } }],
      }),
  );
  assert.equal(result.quiz.length, 1);
  assert.equal(result.quiz[0].pointIndex, 0);
  assert.equal(result.quiz[0].text, quiz[1].text);
  const { snapshot, createStore } = await import("../skills/memory/index.ts");
  const { IDBFactory } = await import("fake-indexeddb");
  const store = createStore(new IDBFactory());
  const study = { ...result, id: "network", roundId: "1" };
  const attempt = snapshot({
    study,
    index: 0,
    chosen: (quiz[1].answer + 1) % 4,
    at: 25,
  });
  assert.equal(attempt.pointName, groups[0].points[1].name);
  await dispatch("memory", { kind: "save", store, attempt });
  const attempts = await dispatch("memory", { kind: "list", store });
  const report = dispatch("mastery", { studyId: study.id, count: 1, attempts });
  assert.equal(report.points[0].wrong, 1);
  assert.equal(
    dispatch("mistake-review", { attempts, wrongOnly: true }).items[0].question
      .reason,
    quiz[1].reason,
  );
  const model = dispatch("mind-map", { groups: result.groups, checked: [] });
  const { blob } = await dispatch("map-export", {
    model,
    title: result.title,
    mastery: report,
    format: "svg",
  });
  assert.match(await blob.text(), /0% 掌握不足/);
});
