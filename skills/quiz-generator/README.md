# 自测出题 `quiz-generator`

根据已有知识点生成题目和解析。只有一个知识点时生成自评题，选项为空。AI 结果未提供可用题目时，服务层会调用本地出题。

- 输入为 `Group[]`
- 返回值为 `Question[]`

本地最多出 8 题，每题最多 3 个干扰项。AI 选择题要求 4 个选项，答案从 0 编号。查看[提示词](prompt.ts)与[结果校验](schema.ts)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/quiz-generator/index.ts";

const points = [{ name: "TCP", detail: "TCP 提供可靠传输。", source: 0 }];
const quiz = skill.run([{ name: "网络", points }]);
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [测试用例](../../tests/skills.test.mjs) · [全部技能](../../README.md)
