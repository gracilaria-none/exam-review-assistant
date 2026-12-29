# 本地文件导入 `file-import`

检查扩展名和文件大小，读取二进制内容，返回 `name`、小写的 `ext` 和 `Uint8Array` 类型的 `bytes`。不读取文档正文。

- 输入为 `File`
- 返回值为 `Promise<DocumentInput>`

[文件策略](../../core/files.ts) 允许 PDF、PPT、PPTX、DOCX、MD、Markdown 和 TXT，单文件上限 20 MiB。界面见 [FilePicker](FilePicker.tsx)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/file-import/index.ts";

const file = new File(["# 第一讲"], "lecture.md");
const data = await skill.run(file);
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [测试用例](../../tests/skills.test.mjs) · [全部技能](../../README.md)
