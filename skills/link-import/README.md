# 链接导入 `link-import`

只接受不含账号密码的 HTTPS 直链。浏览器先尝试无凭据下载，失败后请求站内代理。代理限制主机并检查重定向。取消操作会终止请求。

- 输入为 `string`
- 返回值为 `Promise<File>`

浏览器直连超时为 18 秒，文件大小和扩展名遵循[文件策略](../../core/files.ts)。查看 [LinkForm](LinkForm.tsx) 和[代理实现](proxy.ts)。

## 单独调用

以下示例从项目根目录的 TypeScript 文件中导入。

```ts
import { skill } from "./skills/link-import/index.ts";

async function download(url: string, signal: AbortSignal) {
  return skill.run(url, { signal });
}
```

[模块入口与配置](index.ts) · [共享类型](../../core/types.ts) · [全部技能](../../README.md)

## 独立测试

项目根目录安装依赖后执行 `npm run test:link-import`。可查看[样例数据](tests/fixtures.ts)和[单元测试](tests/unit.test.mjs)。测试不启动网站、不联网，也不需要 API 密钥。
