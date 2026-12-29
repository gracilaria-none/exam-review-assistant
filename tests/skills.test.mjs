import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { skills, dispatch, createDispatcher } from "../core/registry.ts";
import { prepareStudy } from "../core/workflow.ts";
import { analyzeLecture, instructions } from "../services/deepseek.ts";
import { proxy } from "../skills/link-import/proxy.ts";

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
const study = {
  id: "a",
  title: "网络",
  checked: [],
  answers: [],
  sections,
  groups,
  quiz,
  file: file.name,
  method: "本地提取",
};

test("the registry exposes every skill exactly once with its own contract", async () => {
  const names = readdirSync(new URL("../skills/", import.meta.url), {
    withFileTypes: true,
  })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  assert.equal(names.length, 10);
  assert.deepEqual(Object.keys(skills).sort(), names);
  for (const id of names) {
    const mod = await import("../skills/" + id + "/index.ts");
    assert.equal(mod.skill, skills[id]);
    assert.equal(mod.skill.id, id);
    assert.equal(mod.config, mod.skill.config);
    assert.equal(typeof mod.skill.run, "function");
  }
});
test("file-import validates before reading bytes", async () => {
  const data = await dispatch("file-import", file);
  assert.equal(data.ext, "md");
  assert.equal(new TextDecoder().decode(data.bytes), text);
  await assert.rejects(
    dispatch("file-import", new File(["text"], "photo.jpg")),
    /暂不支持/,
  );
  await assert.rejects(
    dispatch("file-import", { name: "huge.pdf", size: 21 * 1024 * 1024 }),
    /20 MB/,
  );
});
test("link-import permits HTTPS, infers PDF names and refuses HTML", async () => {
  const fetch = async () =>
    new Response("bytes", { headers: { "Content-Type": "application/pdf" } });
  const output = await dispatch("link-import", "https://example.org/notes", {
    fetch,
  });
  assert.equal(output.name, "notes.pdf");
  await assert.rejects(
    dispatch("link-import", "http://example.org/a.md", { fetch }),
    /HTTPS/,
  );
  await assert.rejects(
    dispatch("link-import", "https://example.org/a.md", {
      fetch: async () =>
        new Response("<p/>", { headers: { "Content-Type": "text/html" } }),
    }),
    /网页/,
  );
  const rejected = await proxy(
    new Request("https://example.org/api/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ link: "https://example.org/readme.md" }),
    }),
  );
  assert.equal(rejected.status, 400);
});
test("document-parser preserves nonempty line positions across empty lines", async () => {
  const bytes = new TextEncoder().encode("第一行\r\n\r\n第三行");
  assert.deepEqual(
    await dispatch("document-parser", { name: "a.txt", ext: "txt", bytes }),
    [
      { loc: "第 1 行", text: "第一行" },
      { loc: "第 3 行", text: "第三行" },
    ],
  );
  await assert.rejects(
    dispatch("document-parser", {
      name: "a.txt",
      ext: "txt",
      bytes: new Uint8Array(),
    }),
    /未找到可读文字/,
  );
});
test("lecture-check distinguishes unrelated material from ambiguous notes", () => {
  assert.equal(dispatch("lecture-check", sections), "lecture");
  assert.equal(
    dispatch("lecture-check", [{ text: "课后作业和评分标准" }]),
    "rejected",
  );
  assert.equal(
    dispatch("lecture-check", [{ text: "很短的片段" }]),
    "uncertain",
  );
});
test("knowledge joins PDF line wraps without losing Chinese characters or mutating original text", () => {
  const text =
    "TCP 是面向连\n接的传输协议，通过序列号和确认机制确保通信双方的数据可靠传输。";
  const source = [{ text, loc: "第 1 页" }];
  const result = dispatch("knowledge", {
    sections: source,
    file: "lecture.PDF",
  });
  assert.equal(result.groups[0].points[0].detail, text.replace("\n", ""));
  assert.equal(source[0].text, text);
});
test("mind-map keeps stable flat indices across branches and marks progress", () => {
  const model = dispatch("mind-map", { groups, checked: [2] });
  assert.equal(model.count, 4);
  assert.deepEqual(
    model.branches.flatMap((b) => b.points.map((p) => p.index)),
    [0, 1, 2, 3],
  );
  assert.equal(model.branches[1].points[0].done, true);
});
test("source-tracing rejects invalid positions", () => {
  assert.equal(
    dispatch("source-tracing", { sections, source: 2 }).loc,
    "第 3 行",
  );
  for (const source of [-1, 999, 1.3])
    assert.equal(dispatch("source-tracing", { sections, source }), null);
});
test("quiz-generator and quiz-grading lock choices, exclude self assessment and validate options", () => {
  const self = dispatch("quiz-generator", [
    { name: "主题", points: [groups[0].points[0]] },
  ])[0];
  const items = [quiz[0], self];
  const choice = { question: 0, option: quiz[0].answer };
  const first = dispatch("quiz-grading", { quiz: items, answers: [], choice });
  assert.equal(first.summary, "答对 1 / 1 题");
  const second = dispatch("quiz-grading", {
    quiz: items,
    answers: first.answers,
    choice: { ...choice, option: (choice.option + 1) % 4 },
  });
  assert.deepEqual(first, second);
  assert.throws(
    () =>
      dispatch("quiz-grading", {
        quiz: items,
        answers: [],
        choice: { ...choice, option: 7 },
      }),
    RangeError,
  );
});
test("history deduplicates, caps records, deletes and handles storage failure", () => {
  let raw = "broken";
  const storage = {
    getItem: () => raw,
    setItem: (_, v) => {
      raw = v;
    },
  };
  const call = (input) => dispatch("history", { ...input, storage });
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
    for (const file of readdirSync(dir).filter((f) => /\.tsx?$/.test(f))) {
      const source = readFileSync(new URL(file, dir), "utf8");
      for (const [, path] of source.matchAll(/from\s+["']([^"']+)["']/g)) {
        if (path.startsWith("."))
          assert.match(
            path,
            /^(\.\/[^/]+|\.\.\/\.\.\/core\/(skill|files|types)\.ts)$/,
            id + "/" + file + " imports " + path,
          );
      }
    }
  }
});
