# 掌握度 `mastery`

按讲义和知识点汇总客观题。输入为 `studyId`、知识点数量 `count`、答题记录 `attempts` 和可选的正数权重数组 `weights`。从新到旧默认取 5、4、3、2、1。每项分数等于答对的权重之和除以实际参与权重之和，累计答对和答错数使用全部历史。手动勾选、未关联和自评记录不参与计分。

返回每个知识点的分数、状态、配色、累计次数，以及整份讲义的平均分和覆盖率。未测时分数为 `null`，整体平均时按 0 计算。使用未取整的分数求平均，展示时四舍五入。阈值和默认权重见[配置](config.ts)。

## 单独调用

在项目根目录的 TypeScript 文件中使用，返回值为 `Mastery`。

```ts
import { skill } from "./skills/mastery/index.ts";
import { rows } from "./skills/mastery/tests/fixtures.ts";
const report = skill.run({ studyId: "a", count: 2, attempts: rows });
// 第一个知识点 53%，第二个未测试，整体 27%，覆盖率 50%。
```

[入口](index.ts) · [配置](config.ts) · [类型](types.ts) · [执行逻辑](engine.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:mastery`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
