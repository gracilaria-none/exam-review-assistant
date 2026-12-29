# 考前复习助手 · 模块版

从 [第一版 8e88de5](https://github.com/gracilaria-none/exam-review-assistant/commit/8e88de5) 复制的独立开发副本。页眉和浏览器标签统一显示「考前复习助手」，保留第一版示例讲义和本地记录格式。文件导入、知识点提取、出题等 10 项功能可以单独调用和测试。这个目录没有绑定原站点，也没有携带密钥。

## 本地启动

使用 Node.js 22.18 或更高版本。在本目录运行以下命令，然后打开 [本地页面](http://127.0.0.1:5173/)。

```sh
npm ci
npm run dev
```

关闭 AI 开关，导入 [Markdown 示例](samples/network.md)、[PDF 示例](samples/network.pdf) 或 [PPTX 示例](samples/network.pptx) 即可在浏览器里完成复习。也支持 PPT、DOCX、TXT 和 .markdown，每份文件最多 20 MiB。纯图片扫描件需要先做文字识别。

## 技能目录

点击功能名称查看输入、配置、使用示例和相关组件。点击模块名直接打开实现。

| 功能 | 模块入口 | 调用结果 |
| --- | --- | --- |
| [本地文件导入](skills/file-import/README.md) | [`file-import`](skills/file-import/index.ts) | `Promise<DocumentInput>` |
| [链接导入](skills/link-import/README.md) | [`link-import`](skills/link-import/index.ts) | `Promise<File>` |
| [文档解析](skills/document-parser/README.md) | [`document-parser`](skills/document-parser/index.ts) | `Promise<Section[]>` |
| [讲义识别](skills/lecture-check/README.md) | [`lecture-check`](skills/lecture-check/index.ts) | `"lecture" \| "uncertain" \| "rejected"` |
| [知识点提取](skills/knowledge/README.md) | [`knowledge`](skills/knowledge/index.ts) | `Outline \| null` |
| [思维导图](skills/mind-map/README.md) | [`mind-map`](skills/mind-map/index.ts) | `MapModel` |
| [原文溯源](skills/source-tracing/README.md) | [`source-tracing`](skills/source-tracing/index.ts) | `Section \| null` |
| [自测出题](skills/quiz-generator/README.md) | [`quiz-generator`](skills/quiz-generator/index.ts) | `Question[]` |
| [答题评分](skills/quiz-grading/README.md) | [`quiz-grading`](skills/quiz-grading/index.ts) | `{ answers: number[]; correct: number; total: number; summary: string }` |
| [复习记录](skills/history/README.md) | [`history`](skills/history/index.ts) | `{ items: Study[]; warning?: string }` |

## 如何单独调用或替换技能

各目录的 `index.ts` 导出 `Input`、`Output`、`config` 和 `skill`。通过 `skill.run(input, context?)` 调用。异步技能返回 `Promise<Output>`。可选上下文提供取消信号、进度回调和可替换的网络请求函数。各技能共享[类型](core/types.ts)、[接口](core/skill.ts)及[文件规则](core/files.ts)，不直接导入其他技能。

以下示例只调用知识点提取，不启动页面或访问 AI。

```ts
import { skill as knowledge } from "./skills/knowledge/index.ts";

const outline = knowledge.run({
  file: "网络.md",
  sections: [{ loc: "第 1 行", text: "TCP 是一种面向连接的可靠传输协议。" }],
});
console.log(outline?.groups);
```

[注册表](core/registry.ts) 根据技能 ID 推导输入和返回类型。[工作流](core/workflow.ts) 负责按顺序调用导入、解析、讲义识别、知识点提取和出题。下面的写法只改变这次本地复习生成的题数，其他调用沿用默认配置。

```ts
import { createDispatcher, dispatch } from "./core/registry.ts";
import { prepareStudy } from "./core/workflow.ts";

const run = createDispatcher({
  "quiz-generator": groups => dispatch("quiz-generator", groups).slice(0, 3),
});
export async function review(file: File) {
  return prepareStudy({ file }, { ai: false, run, progress: console.log });
}
```

导图、溯源、评分和历史记录由对应视图在交互时调用。要添加技能，在 `skills/` 下新建目录，用 `defineSkill` 定义唯一 ID、配置和执行函数，然后在注册表中登记，并在工作流或视图中调用。把单元测试放在 [tests](tests/) 中。原有 [read](lib/read.ts) 和 [review](lib/review.ts) 入口仍可使用。

## 可选的 DeepSeek 分析

AI 开关默认开启。开启时，浏览器向本站发送最多 800 段、共 48,000 字符的讲义文本和原文下标。服务端将[讲义识别](skills/lecture-check/prompt.ts)、[知识点提取](skills/knowledge/prompt.ts)和[自测出题](skills/quiz-generator/prompt.ts)的提示词合并为一次 [DeepSeek 请求](services/deepseek.ts)，校验结果并剔除无法定位的引用。关闭 AI 后，本地文件内容只在浏览器里处理。链接导入仍需联网。

如果未配置密钥、请求失败或达到[额度](services/quota.ts)，本地识别为讲义的材料会自动使用本地提取。明确判定不适用的材料会停止处理。复习记录和原文仅保存在当前浏览器对应站点的本地存储里，最多保留最近 8 条，不跨设备同步。

需要启用 AI 时，将 [.env.example](.env.example) 复制为 `.env` 并填写服务端变量 `DEEPSEEK_API_KEY`。该文件已加入 [.gitignore](.gitignore) 和 [.ignore](.ignore)。本地 D1 仅用于额度统计。全新解压的副本首次启用 AI 时，在项目根目录执行下列命令。已建表的环境跳过第二条命令。

```sh
npm run build
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_blue_galactus.sql
npm start -- --port 5173
```

## 验证

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

[自动化测试](tests/skills.test.mjs) 包括技能隔离、单项替换、取消、AI 故障回退和 PDF 中文换行。另有[第一版兼容性测试](tests/review.test.mjs)。

运行 `npm run dev` 后，在另一个终端运行 `npm run test:browser`。该测试使用本机 Chrome 或 Chromium，覆盖示例导入、作业拦截、模拟链接、原文定位、掌握状态、自测、历史记录和多种屏幕宽度。可用环境变量 `CHROME_PATH` 指定浏览器路径、`REVIEW_URL` 指定测试地址。测试不需要真实密钥。
