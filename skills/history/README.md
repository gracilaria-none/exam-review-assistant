# 复习记录 `history`

注入提供 `getItem` 和 `setItem` 的存储对象。保存时带上 `items` 和 `study`，删除时带上 `items` 和 `id`。写入失败会返回更新后的内存记录和警告。

- 输入为 `{ storage, kind: "load" | "save" | "delete", ... }`
- 返回值为 `{ items: Study[]; warning?: string }`

沿用第一版的 `zhiye.reviews.v1` 存储键，按 ID 去重，最近 8 条排在前面。查看 [useHistory](useHistory.ts) 和[记录列表](HistoryList.tsx)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/history/index.ts";

const storage = window.localStorage;
const { items } = skill.run({ kind: "load", storage });
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [测试用例](../../tests/skills.test.mjs) · [全部技能](../../README.md)
