# 文档解析 `document-parser`

按原文顺序输出位置 `loc` 与正文 `text`。PDF.js 读取文字层，CFB 读取旧版 PPT，PPTX 和 DOCX 从压缩包里的 XML 提取文本。纯图片扫描件需要先做 OCR。

- 输入为 `DocumentInput`
- 返回值为 `Promise<Section[]>`

PDF 最多 300 页，正文最多 5,000 段、350,000 字符，Office 解析所选 XML 的解压上限为 32 MiB。Office XML 解析需要浏览器的 DOMParser。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/document-parser/index.ts";

const bytes = new TextEncoder().encode("# 网络原理\nTCP 提供可靠传输。");
const sections = await skill.run({ name: "网络.md", ext: "md", bytes }, {
  progress: console.log,
});
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [测试用例](../../tests/skills.test.mjs) · [全部技能](../../README.md)
