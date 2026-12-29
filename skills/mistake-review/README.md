# 错题回顾 `mistake-review`

传入 `attempts`，可指定讲义 `studyId`、知识点 `pointIndex`、仅看错题 `wrongOnly` 及显示条数 `limit`。默认显示最近 12 条，不修改原始记录。统计值覆盖完整筛选范围，每次错误均保留，答对同题后仍可回顾旧错误。自评记录只计入总记录数。界面见 [Records](Records.tsx)。

## 单独调用

在项目根目录的 TypeScript 文件中使用，返回值为 `{ items, total, wrong, right }`。

```ts
import { skill } from "./skills/mistake-review/index.ts";
import { attempts } from "./skills/mistake-review/tests/fixtures.ts";
const result = skill.run({ attempts, studyId: "a", wrongOnly: true });
// 两次错误，按作答时间降序排列。
```

[入口](index.ts) · [配置](config.ts) · [类型](types.ts) · [执行逻辑](engine.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:mistake-review`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
