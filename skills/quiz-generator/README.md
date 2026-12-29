# 自测出题 `quiz-generator`

根据已有知识点生成题目和解析。只有一个知识点时生成自评题，选项为空。AI 结果未提供可用题目时，服务层会调用本地出题。

- 输入为 `Group[]`
- 返回值为 `Question[]`

每题用 `pointIndex` 指向展平后的知识点，跨组从 0 编号。本地每批最多出 8 题，每题最多 3 个干扰项。AI 选择题要求 4 个选项，答案从 0 编号。查看[提示词](prompt.ts)与[结果校验](schema.ts)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/quiz-generator/index.ts";

const points = [{ name: "TCP", detail: "TCP 提供可靠传输。", source: 0 }];
const quiz = skill.run([{ name: "网络", points }]);
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:quiz-generator`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
