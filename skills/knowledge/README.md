# 知识点提取 `knowledge`

按标题和内容整理分组，保留每个知识点的原文下标。PDF 中文跨行时仅拼接用于提取的文本，保留行尾汉字和原文换行。没有可用知识点时返回 null。

- 输入为 `{ sections: Section[]; file: string }`
- 返回值为 `Outline | null`

本地最多 24 个知识点，默认每组 5 个，详情上限 320 字符。AI [采样](sample.ts)最多 800 段、48,000 字符。另见[提示词](prompt.ts)、[结果校验](schema.ts)和[列表](KnowledgeList.tsx)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/knowledge/index.ts";

const outline = skill.run({
  file: "网络.pdf",
  sections: [{ loc: "第 1 页", text: "传输层提供端到端的通\n信服务。" }],
});
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:knowledge`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
