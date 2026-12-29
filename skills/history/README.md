# 复习记录 `history`

注入提供 `getItem` 和 `setItem` 的存储对象。保存时带上 `items` 和 `study`，删除时带上 `items` 和 `id`。写入失败会返回更新后的内存记录和警告。

- 输入为 `{ storage, kind: "load" | "save" | "delete", ... }`
- 返回值为 `{ items: Study[]; warning?: string }`

这里保存最近的复习进度。跨轮次的答题快照由[答题记忆](../memory/README.md)独立保存。沿用第一版的 `zhiye.reviews.v1` 存储键，按 ID 去重，最近 8 条排在前面。查看 [useHistory](useHistory.ts) 和[记录列表](HistoryList.tsx)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/history/index.ts";

const storage = window.localStorage;
const { items } = skill.run({ kind: "load", storage });
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:history`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
