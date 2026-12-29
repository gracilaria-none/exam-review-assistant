# 讲义识别 `lecture-check`

识别课程术语、标题和作业要求。明确拒绝的内容在本地停止处理。结果不确定时，只有开启 AI 才会继续判断。

- 输入为 `ReadonlyArray<{ text: string }>`
- 返回值为 `"lecture" | "uncertain" | "rejected"`

作业特征检查前 30 段，正文不足 36 字符时无法仅凭长度判断为讲义。AI 识别规则见[提示词](prompt.ts)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/lecture-check/index.ts";

const verdict = skill.run([{ text: "课后作业：请阅读提交方式及评分标准。" }]);
// verdict === "rejected"
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [测试用例](../../tests/skills.test.mjs) · [全部技能](../../README.md)
