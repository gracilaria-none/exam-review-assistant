# 答题记忆 `memory`

保存题目快照、全部选项、作答、正确答案、解析、时间、知识点及讲义。调用 `snapshot` 时传入 `study`、题号 `index`、选项 `chosen` 和毫秒时间 `at`。自评题的 `correct` 为 `null`。唯一键由讲义 ID、自测轮次和题号组成，重复保存同一题不会增加答题次数。

`list` 返回全部记录，`save` 和 `delete` 在事务完成后返回空数组。可注入任意实现了 `list/save/remove` 的存储对象。浏览器默认使用 [IndexedDB](indexedDB.ts)，[页面适配器](useMemory.ts) 在存储不可用时显示警告。单元测试使用内存中的独立数据库。

## 单独调用

在项目根目录的 TypeScript 文件中使用，返回值为 `Promise<Attempt[]>`。

```ts
import { skill } from "./skills/memory/index.ts";
import { createStore, snapshot } from "./skills/memory/index.ts";
import { study } from "./skills/memory/tests/fixtures.ts";
const store = createStore(window.indexedDB);
const attempt = snapshot({ study, index: 0, chosen: 1, at: Date.now() });
await skill.run({ kind: "save", store, attempt });
const rows = await skill.run({ kind: "list", store });
```

[入口](index.ts) · [配置](config.ts) · [类型](types.ts) · [执行逻辑](engine.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:memory`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
