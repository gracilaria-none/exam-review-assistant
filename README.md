# exam-review-assistant · Cloudflare 版

[版本目录](https://github.com/gracilaria-none/exam-review-assistant/tree/main) · [本地版](https://github.com/gracilaria-none/exam-review-assistant/tree/local) · [在线使用](https://exam-review.gracilaria.workers.dev) · [示例 PDF](samples/network.pdf) · [示例 PPTX](samples/network.pptx) · [示例 Markdown](samples/network.md)

上传讲义或粘贴公开 HTTPS 文件直链。点击导图中的知识点查看解释和原文，在列表中勾选掌握情况，再做自测。非讲义会提示“暂不支持此功能”。首页提供三份免上传示例。

| 文件 | 原文位置 |
| --- | --- |
| PDF | 文件页码 |
| PPT、PPTX | 幻灯片编号 |
| DOCX | 段落编号 |
| Markdown、TXT | 行号 |

## 快速体验

打开在线版，选择首页的“细胞的结构与功能”。点击导图中的“细胞膜”打开知识点列表，点击“第 1 页”查看原文。进入“自测题”选择答案后即可查看解析。内置示例无需调用 AI。

## 获取源码与本地运行

使用 Node.js 22.18+ 和 npm。执行以下命令安装依赖并创建本地配置。若已有配置，请保留原文件。

```sh
git clone --branch cloudflare --single-branch https://github.com/gracilaria-none/exam-review-assistant.git exam-review-cloudflare
cd exam-review-cloudflare
npm ci
cp -n .env.example .env
```

在本机的 `.env` 内设置 `DEEPSEEK_API_KEY`。不配置时可以使用规则提取和示例。第一次启用 AI 前先构建项目、初始化一次本地 D1 用量表，然后启动开发服务器。

```sh
npm run build
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_blue_galactus.sql
npm run dev
```

打开终端显示的本地网址。使用 `npm test` 验证知识点顺序、非讲义判断、长文取样及出题逻辑，使用 `npm run typecheck` 检查类型。

## 部署到 Cloudflare Workers

首次部署时，先用 Wrangler 登录并在自己的 Cloudflare 账号中创建 D1 数据库。如果已有本项目的同名数据库，跳过创建命令。

```sh
npx wrangler login
npx wrangler d1 create exam-review-usage
npm run workers:prepare
npm run workers:migrate
npm run workers:deploy
npx wrangler secret put DEEPSEEK_API_KEY --config dist/server/wrangler.production.json
```

在 Wrangler 的隐藏输入提示中填写密钥。不要将密钥写入源码、命令参数或公开配置。若使用多个 Cloudflare 账号，先通过环境变量 `CLOUDFLARE_ACCOUNT_ID` 指定目标账号。

后续更新依次运行 `npm run workers:prepare`、`npm run workers:migrate` 和 `npm run workers:deploy`，Wrangler 会保留已配置的密钥。部署到 `exam-review`，以 Wrangler 返回的 HTTPS 地址为准。构建会重建输出目录，请在最后一次构建之后生成生产配置。

`npm run workers:check` 可以验证打包和资源绑定，不会发布网站或访问远程数据库。不同域名的浏览器存储相互独立，旧站的复习记录不会自动转移到新域名。

## 项目结构

| 位置 | 用途 |
| --- | --- |
| [app/page.tsx](app/page.tsx) | 导入、导图、原文、自测与复习记录 |
| [lib/read.ts](lib/read.ts) · [lib/review.ts](lib/review.ts) | 文件解析、原文定位、本地提取和长文取样 |
| [app/api/review/route.ts](app/api/review/route.ts) | 校验输入、核对额度、调用 DeepSeek 和检查返回的出处编号 |
| [app/api/import/route.ts](app/api/import/route.ts) | 对允许的公开文件来源提供链接导入代理 |
| [db/schema.ts](db/schema.ts) · [drizzle](drizzle) | D1 用量表及迁移文件 |
| [scripts/workers-config.mjs](scripts/workers-config.mjs) | 生成独立的 Workers 部署配置 |
| [tests/review.test.mjs](tests/review.test.mjs) | 讲义判断、取样和出题测试 |

## 运行方式与限制

- React、Vinext 和 Cloudflare Workers 提供界面与服务端接口。浏览器用 PDF.js、fflate 和 CFB 解析文字。每个文件最大 20 MB，PDF 最多 300 页，最多读取 35 万字符或 5000 个非空片段。图片扫描件需要先做 OCR，复杂的旧版 PPT 建议另存为 PPTX。
- 链接导入优先由浏览器读取，目标站需允许跨域访问。对部分公开站点提供受限代理。需要登录、禁止跨域或提供预览网页的链接可改为下载后上传。
- AI 模式将最多 800 个片段、共 48000 个字符交给 DeepSeek Flash。长文件会取样，建议按章导入。模型判断和解释可能出错，可查看引用原文。关闭 AI 或服务不可用时使用本地启发式提取，适合有清晰标题和定义的文字。
- 最近 8 份原文文本、答题和掌握进度保存在当前浏览器的 localStorage 中，可在复习记录中逐条删除。请勿导入敏感文件。
- Cloudflare Workers 部署使用服务端 Secret 和名为 DB 的 D1 绑定。用量表只记录当日计数和按日散列的来源标识。每个来源每天最多 10 次 AI 请求，整个站点每天最多 80 次，按 UTC 日期计数。站点不会把密钥打包进浏览器。
