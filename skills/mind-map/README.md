# 思维导图 `mind-map`

按分组生成 `branches`，返回知识点总数 `count`。每个节点有跨分组连续的 `index`，从 0 开始。`checked` 存放已掌握的节点下标，`done` 标记掌握状态。

- 输入为 `{ groups: Group[]; checked: number[] }`
- 返回值为 `MapModel`

`tones` 默认按 3 种配色循环。图形和点击交互见 [MindMap](MindMap.tsx)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/mind-map/index.ts";

const point = { name: "TCP", detail: "提供可靠传输", source: 0 };
const map = skill.run({ groups: [{ name: "传输层", points: [point] }], checked: [0] });
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [测试用例](../../tests/skills.test.mjs) · [全部技能](../../README.md)
