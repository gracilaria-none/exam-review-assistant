# 思维导图 `mind-map`

按分组生成 `branches`，返回知识点总数 `count`。每个节点有跨分组连续的 `index`，从 0 开始。`checked` 存放已掌握的节点下标，`done` 标记掌握状态。

- 输入为 `{ groups: Group[]; checked: number[] }`
- 返回值为 `MapModel`

`tones` 默认按 3 种配色循环。图形和点击交互见 [MindMap](MindMap.tsx)。

页面将掌握度和下载控件作为参数传入。单独生成导图数据无需启动评分或下载功能。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/mind-map/index.ts";

const point = { name: "TCP", detail: "提供可靠传输", source: 0 };
const map = skill.run({ groups: [{ name: "传输层", points: [point] }], checked: [0] });
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:mind-map`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
