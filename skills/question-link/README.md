# 题目关联 `question-link`

按分组顺序为知识点连续编号，从 0 开始。输入为 `groups` 和 `quiz`，返回对应的新数组。传入 `retainedSources` 后，丢弃无效原文引用和关联题目，再重排剩余题目的 `pointIndex`。同一个原文片段可以有多个知识点。

旧数据缺少编号时，按正确选项与知识点名称、解析与详情的完全匹配寻找唯一候选。无法唯一确定的题目保留记录，显示「未关联」，不参与知识点评分。

## 单独调用

在项目根目录的 TypeScript 文件中使用，返回值为 `{ groups, quiz }`。

```ts
import { skill } from "./skills/question-link/index.ts";
import { groups, quiz } from "./skills/question-link/tests/fixtures.ts";
const linked = skill.run({ groups, quiz, retainedSources: new Set([0, 2]) });
// 原下标 2 变为 1，原下标 1 对应的题目已移除。
```

[入口](index.ts) · [配置](config.ts) · [类型](types.ts) · [执行逻辑](engine.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:question-link`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
