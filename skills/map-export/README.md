# 导图下载 `map-export`

传入讲义标题 `title`、导图数据 `model`、掌握度 `mastery` 和格式 `format`。每个叶节点的 `index` 对应同一位置的掌握度数据。直接从全部节点生成 SVG，按名称长度换行。PNG 默认以两倍分辨率渲染，超大图片会按边长和像素上限缩放。PDF 根据排版高度分页，每页嵌入一张 PNG，适合打印，文字不能直接选取。

SVG 可直接在 Node 中导出。PNG 和 PDF 默认使用浏览器 Canvas，测试可注入 `raster` 将绘图数据转为 PNG Blob。界面见 [Download](Download.tsx)。

## 单独调用

在项目根目录的 TypeScript 文件中使用，返回值为 `Promise<{ blob, filename }>`。

```ts
import { skill } from "./skills/map-export/index.ts";
import { data } from "./skills/map-export/tests/fixtures.ts";
const { blob, filename } = await skill.run({ ...data, format: "svg" });
console.log(filename, blob.size);
```

[入口](index.ts) · [配置](config.ts) · [类型](types.ts) · [执行逻辑](engine.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:map-export`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
