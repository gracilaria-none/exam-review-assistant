# 答题评分 `quiz-grading`

题号和选项从 0 开始。传入 choice 可记录一次作答，省略时只统计分数。返回新的答案数组，自评题不计入总分。非法题号或选项会抛出 RangeError。

- 输入为 `{ quiz: Question[]; answers: number[]; choice?: { question: number; option: number } }`
- 返回值为 `{ answers: number[]; correct: number; total: number; summary: string }`

`allowChange` 默认为 false，首次选择后锁定。`selfReviewLabel` 用于全为自评题时的提示。界面见 [Quiz](Quiz.tsx)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/quiz-grading/index.ts";

const quiz = [{ text: "可靠传输协议？", options: ["UDP", "TCP"], answer: 1, reason: "TCP 支持重传。" }];
const result = skill.run({ quiz, answers: [], choice: { question: 0, option: 1 } });
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:quiz-grading`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
