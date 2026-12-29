# 考前复习助手 · 模块版

[打开在线版](https://exam-review.gracilaria.workers.dev) · [V2 源码](https://github.com/gracilaria-none/exam-review-assistant/tree/v2)

V2 沿用[第一版](https://github.com/gracilaria-none/exam-review-assistant/commit/8e88de5)的示例讲义和本地记录格式。文件导入、知识点提取、出题、答题记忆和导图导出等 15 项功能可以单独调用和测试。

## 本地启动

使用 Node.js 22.18 或更高版本。在本目录运行以下命令，然后打开 [本地页面](http://127.0.0.1:5173/)。

```sh
npm ci
npm run dev
```

关闭 AI 开关，导入 [Markdown 示例](samples/network.md)、[PDF 示例](samples/network.pdf) 或 [PPTX 示例](samples/network.pptx) 即可在浏览器里完成复习。也支持 PPT、DOCX、TXT 和 .markdown，每份文件最多 20 MiB。纯图片扫描件需要先做文字识别。

## 自测、掌握度与导出

1. 导入讲义并打开「自测题」。每次作答保留题目、选项、你的答案、正确答案、解析、时间和对应知识点。重新自测保留之前的记录。还有未覆盖的知识点时，结果页可追加练习。
2. 在「答题记录」里筛选知识点、查看历次错题或返回知识点详解。在知识点列表里点击分数，也能查看该知识点的答题记录。
3. 顶部同时显示整体掌握度和测试覆盖率。每个知识点最近五次客观题从新到旧按 **5、4、3、2、1** 加权，只使用实际作答次数对应的权重。例如先错后对，得分为 5 ÷ (5 + 4) ≈ 56%。整体取所有知识点的平均分，未测按 0 计。覆盖率为有客观题作答的知识点占比。手动标记和自评题不计分。
4. 进入「思维导图」，选择 PNG、SVG 或 PDF 后点击「下载导图」。按完整节点重排，保留掌握度、配色和覆盖率。长导图自动分页，PDF 为图片版。

答题记忆使用当前站点的 IndexedDB，按讲义 ID 隔离。重新导入相同文件会新建讲义。通过「复习记录」可继续之前的进度，也可在「全部答题记忆」中查看已归档记录。删除讲义会一并删除对应答题记忆。清除浏览器站点数据会清空本地记录，数据不会自动同步到其他设备。

首次打开旧讲义时会导入仍保留的答案，未记录的答题时间标为「旧版记录」。没有唯一知识点匹配的旧题不参与评分。此前已被重测覆盖的答案无法恢复。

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
| [答题记忆](skills/memory/README.md) | [`memory`](skills/memory/index.ts) | `Promise<Attempt[]>` |
| [题目关联](skills/question-link/README.md) | [`question-link`](skills/question-link/index.ts) | `{ groups, quiz }` |
| [掌握度](skills/mastery/README.md) | [`mastery`](skills/mastery/index.ts) | `Mastery` |
| [错题回顾](skills/mistake-review/README.md) | [`mistake-review`](skills/mistake-review/index.ts) | `{ items, total, wrong, right }` |
| [导图下载](skills/map-export/README.md) | [`map-export`](skills/map-export/index.ts) | `Promise<{ blob, filename }>` |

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

导图、溯源、评分和历史记录由对应视图在交互时调用。要添加技能，在 `skills/` 下新建目录，用 `defineSkill` 定义唯一 ID、配置和执行函数，然后在注册表中登记，并在工作流或视图中调用。每个模块在自身的 `tests/` 下维护样例和单元测试，[项目级测试](tests/) 验证跨模块流程和依赖边界。原有 [read](lib/read.ts) 和 [review](lib/review.ts) 入口仍可使用。

## 可选的 DeepSeek 分析

AI 开关默认开启。开启时，浏览器向本站发送最多 800 段、共 48,000 字符的讲义文本和原文下标。服务端将[讲义识别](skills/lecture-check/prompt.ts)、[知识点提取](skills/knowledge/prompt.ts)和[自测出题](skills/quiz-generator/prompt.ts)的提示词合并为一次 [DeepSeek 请求](services/deepseek.ts)，校验结果并剔除无法定位的引用。关闭 AI 后，本地文件内容只在浏览器里处理。链接导入仍需联网。

如果未配置密钥、请求失败或达到[额度](services/quota.ts)，本地识别为讲义的材料会自动使用本地提取。明确判定不适用的材料会停止处理。复习记录和原文仅保存在当前浏览器对应站点的本地存储里，最多保留最近 8 条，不跨设备同步。

需要启用 AI 时，将 [.env.example](.env.example) 复制为 `.env` 并填写服务端变量 `DEEPSEEK_API_KEY`。该文件已加入 [.gitignore](.gitignore) 和 [.ignore](.ignore)。本地 D1 仅用于额度统计。全新解压的副本首次启用 AI 时，在项目根目录执行下列命令。已建表的环境跳过第二条命令。

```sh
npm run build
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_blue_galactus.sql
npm start -- --port 5173
```

## 更新 Cloudflare Workers

生产环境使用同一个 `exam-review` Worker，`DB` 绑定到 `exam-review-usage`。答题记忆保存在浏览器中，D1 只统计用量。更新同一网址时，用户可在原浏览器打开之前的讲义。切换设备或浏览器不会自动同步。

在已授权的 Cloudflare 账号下，从 V2 项目根目录依次运行以下命令。若配置了多个账号，可以先设置 `CLOUDFLARE_ACCOUNT_ID`。确保当前账号拥有目标 Worker 和数据库。

```sh
npx wrangler whoami
npm test
npm run typecheck
npm run workers:prepare
npx wrangler deploy --dry-run --config dist/server/wrangler.production.json --keep-vars
```

`workers:prepare` 构建网站并查询现有 D1 的标识，生成的生产配置仅保存在构建目录中。再次构建会覆盖该目录。仅在有未执行的数据库迁移时运行 `npm run workers:migrate`。V1 升级到 V2 不需要修改用量表。也可以用 `npm run workers:check` 单独进行不连接生产数据库的打包检查。

确认打包结果和数据库绑定后，执行以下命令发布到原网址并检查流量。发布会将该 Worker 的全部流量切换到新版本，保留已配置的 `DEEPSEEK_API_KEY` 和旧版本的回滚记录。

```sh
npm run workers:deploy
npx wrangler deployments status --name exam-review
```

## 验证

每个模块可以单独运行测试。命令为 `npm run test:模块名`，模块名见上表。例如 `npm run test:mastery` 只测试加权算法，`npm run test:memory` 使用独立的模拟 IndexedDB。模块测试不依赖网站、网络或密钥。浏览器测试会在隔离的临时浏览器环境中生成测试记录和下载文件。

```sh
npm test
npm run test:integration
npm run typecheck
npm run lint
npm run build
```

[自动化测试](tests/skills.test.mjs) 包括技能隔离、单项替换、取消、AI 故障回退和 PDF 中文换行。另有[第一版兼容性测试](tests/review.test.mjs)。

运行 `npm run dev` 后，在另一个终端运行 `npm run test:browser`。该测试使用本机 Chrome 或 Chromium，覆盖示例导入、作业拦截、模拟链接、原文定位、掌握状态、自测、历史恢复、旧数据迁移、错题筛选、权重计算、三种格式下载和多种屏幕宽度。可用环境变量 `CHROME_PATH` 指定浏览器路径、`REVIEW_URL` 指定测试地址。测试不需要真实密钥。
