# exam-review-assistant · 本地版

[版本目录](https://github.com/gracilaria-none/exam-review-assistant/tree/main) · [Cloudflare 版](https://github.com/gracilaria-none/exam-review-assistant/tree/cloudflare) · [在线体验](https://exam-review.gracilaria.workers.dev/)

讲义解析、知识点提取和出题都在浏览器里完成。适合在本机复习有明确标题、定义和分段的讲义。无需 API Key、数据库或 Cloudflare 账号。

## 快速启动

准备 Node.js 22.18 或更高版本及 npm。首次安装依赖需要联网。

```sh
git clone --branch local --single-branch https://github.com/gracilaria-none/exam-review-assistant.git exam-review-local
cd exam-review-local
npm ci
npm run dev
```

打开终端显示的本机地址，通常是 `http://127.0.0.1:5173/`。开发服务器只监听本机。要预览静态构建，执行 `npm run build` 和 `npm run preview`，通过终端给出的网址访问。

## 用示例验证

1. 选择“上传文件”，导入 [计算机网络讲义](samples/network.md)。也可以使用同一份 [PDF](samples/network.pdf) 或 [PPTX](samples/network.pptx)。
2. Markdown 示例应显示“传输层”和“网络层”两个主题，共四个知识点。点击 TCP，再点“第 3 行”核对原文。
3. 勾选已掌握的知识点，进入“自测题”作答。答完查看结果，刷新后通过“复习记录”继续。

## 文件与限制

| 输入 | 原文定位 | 使用提示 |
| --- | --- | --- |
| PDF | 页码 | 最多 300 页，扫描件先做文字识别 |
| PPT、PPTX | 幻灯片编号 | 旧格式解析不完整时可另存为 PPTX |
| DOCX | 段落编号 | 使用文档中的文字段落 |
| Markdown、TXT | 行号 | 保留标题和定义有助于分组 |

- 单份文件上限为 20 MB，最多 35 万字符、5000 个非空片段。建议将长讲义按章节拆分。
- 本地规则最多提取 24 个知识点，生成最多 8 道题。只有一个知识点时使用自评题。识别不出讲义时页面会提示“暂不支持此功能”。
- 上传本机文件不需要联网。用“链接导入”时，浏览器会请求填写的 HTTPS 地址，目标站点需允许跨域读取。失败时可下载后再选择文件。
- 最近 8 份记录保存在当前浏览器中。不同域名、端口和设备的记录相互独立，清除站点数据会同时清除记录。

## 项目结构与验证

| 位置 | 用途 |
| --- | --- |
| [app/main.tsx](app/main.tsx) · [app/page.tsx](app/page.tsx) | React 入口、导入、导图、列表和自测 |
| [lib/read.ts](lib/read.ts) | 文件解析、原文位置和链接读取 |
| [lib/review.ts](lib/review.ts) | 讲义判断、分组、知识点提取与出题 |
| [scripts/pdf-assets.mjs](scripts/pdf-assets.mjs) | 将 PDF 解析资源复制到本地 |
| [tests/review.test.mjs](tests/review.test.mjs) | 本地提取与自测规则的回归测试 |

运行 `npm test`、`npm run typecheck` 和 `npm run build` 检查测试、类型和静态构建。构建输出位于 `dist/`，可部署到静态网站的根目录。
