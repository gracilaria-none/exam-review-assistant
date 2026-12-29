# 原文溯源 `source-tracing`

`source` 是原文数组中从 0 开始的下标。页面展示的位置取自 `loc`。负数、小数和越界下标返回 null，避免误指其他段落。

- 输入为 `{ sections: readonly Section[]; source: number }`
- 返回值为 `Section | null`

`missingLabel` 指定缺失原文时的文案。界面见 [SourceLink](SourceLink.tsx)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/source-tracing/index.ts";

const original = skill.run({
  sections: [{ loc: "第 3 页", text: "本节介绍 TCP。" }], source: 0,
});
// original?.loc === "第 3 页"
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [测试用例](../../tests/skills.test.mjs) · [全部技能](../../README.md)
