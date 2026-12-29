# exam-review-assistant · 考前复习助手

[打开考前复习助手](https://exam-review.gracilaria.workers.dev/) · [示例 PDF](https://github.com/gracilaria-none/exam-review-assistant/blob/cloudflare/samples/network.pdf) · [示例 PPTX](https://github.com/gracilaria-none/exam-review-assistant/blob/cloudflare/samples/network.pptx) · [示例 Markdown](https://github.com/gracilaria-none/exam-review-assistant/blob/local/samples/network.md)

导入讲义后，先看思维导图梳理各章内容，再按知识点逐项复习。遇到不确定的概念，点击出处查看原文，最后用自测题检查掌握情况。

**`main` 维护版本目录。** 两个代码分支都包含完整的项目文件、示例讲义、运行说明和测试。下载源码时，请先选择对应分支。

## 选择版本

| 使用场景 | Git 分支 | 入口与说明 |
| --- | --- | --- |
| 直接使用网站，或自行部署带 DeepSeek 分析的版本 | [`cloudflare`](https://github.com/gracilaria-none/exam-review-assistant/tree/cloudflare) | [在线使用](https://exam-review.gracilaria.workers.dev/) · [部署说明](https://github.com/gracilaria-none/exam-review-assistant/blob/cloudflare/README.md) |
| 在本机处理讲义，无需 API Key、账号或数据库 | [`local`](https://github.com/gracilaria-none/exam-review-assistant/tree/local) | [本地运行说明](https://github.com/gracilaria-none/exam-review-assistant/blob/local/README.md) |

两个版本均支持本地文件、公开 HTTPS 文件直链、思维导图、知识点列表、原文定位、自测和复习记录。在线版可以关闭 AI 分析。本地版只用浏览器内的规则提取知识点，适合标题和定义清晰的讲义。

## 快速启动

### 直接体验

1. [打开网站](https://exam-review.gracilaria.workers.dev/)，点击示例讲义“细胞的结构与功能”，无需登录或上传文件。
2. 在导图中点击“细胞膜”，进入知识点列表。点击“第 1 页”核对原文，复习后勾选该知识点。
3. 切换到“自测题”，选择答案查看解析。完成后可回顾答题，也可以通过“复习记录”继续学习。

### 本地运行

准备 Node.js 22.18 或更高版本及 npm。首次安装依赖需要联网。

```sh
git clone --branch local --single-branch https://github.com/gracilaria-none/exam-review-assistant.git exam-review-local
cd exam-review-local
npm ci
npm run dev
```

打开终端显示的本机地址，选择 `samples/network.md`。导图应显示“传输层”和“网络层”两个主题，共四个知识点。通过 TCP 的出处可以查看第 3 行原文。

### 开发 Cloudflare 版

```sh
git clone --branch cloudflare --single-branch https://github.com/gracilaria-none/exam-review-assistant.git exam-review-cloudflare
cd exam-review-cloudflare
npm ci
npm run workers:check
```

这组命令只检查构建和资源绑定。要在自己的账号下发布，请按 [Cloudflare 版 README](https://github.com/gracilaria-none/exam-review-assistant/blob/cloudflare/README.md) 配置 D1 和服务端密钥。请将本机密钥保存在未被 Git 跟踪的 `.env` 中。

## 文件格式与原文定位

| 文件格式 | 出处 | 使用提示 |
| --- | --- | --- |
| PDF | 第几页 | 最多 300 页。扫描件请先做文字识别 |
| PPT、PPTX | 幻灯片编号 | 旧版 PPT 解析不完整时可另存为 PPTX |
| DOCX | 段落编号 | 按文档中的文字段落定位 |
| Markdown、TXT | 行号 | 建议保留章节标题和定义 |

每份文件最大 20 MB，最多读取 35 万字符或 5000 个非空片段。长讲义可按章导入。链接需要指向可公开读取的文件，遇到跨域限制时可先下载，再从本机选择文件。

开启 AI 分析时，在线版会将提取的讲义文字发送给 DeepSeek，长文会取样。复习记录仅保存在当前浏览器中，最多保留 8 份，不同设备和网址之间不会自动同步。

## 项目结构

| 模块 | Cloudflare 版 | 本地版 |
| --- | --- | --- |
| 复习界面 | [app/page.tsx](https://github.com/gracilaria-none/exam-review-assistant/blob/cloudflare/app/page.tsx) | [app/page.tsx](https://github.com/gracilaria-none/exam-review-assistant/blob/local/app/page.tsx) |
| 文件与原文解析 | [lib/read.ts](https://github.com/gracilaria-none/exam-review-assistant/blob/cloudflare/lib/read.ts) | [lib/read.ts](https://github.com/gracilaria-none/exam-review-assistant/blob/local/lib/read.ts) |
| 知识点与出题 | [服务端分析](https://github.com/gracilaria-none/exam-review-assistant/blob/cloudflare/app/api/review/route.ts) · [本地规则](https://github.com/gracilaria-none/exam-review-assistant/blob/cloudflare/lib/review.ts) | [本地规则](https://github.com/gracilaria-none/exam-review-assistant/blob/local/lib/review.ts) |
| 启动与构建 | [Workers 配置](https://github.com/gracilaria-none/exam-review-assistant/blob/cloudflare/scripts/workers-config.mjs) | [Vite 配置](https://github.com/gracilaria-none/exam-review-assistant/blob/local/vite.config.ts) |

## 验证记录

2026-12-29 按分支检查了以下内容。

| 版本 | 可复现的检查 | 验证结果 |
| --- | --- | --- |
| Cloudflare | `npm test`、`npm run typecheck`、`npm run workers:check` | 5 项测试、类型检查及部署试构建通过。线上桌面和手机模拟浏览器均可免登录打开示例 |
| 本地 | `npm test`、`npm run typecheck`、`npm run build` | 5 项测试、类型检查及静态构建通过。六种文件导入、原文定位、自测和记录恢复通过 |

## 维护约定

在对应代码分支修改功能和使用说明。两个版本共享的解析、出题逻辑有变动时，分别运行测试。分支名、线上网址或示例路径发生变化时，同步更新本页链接。
