import { defineSkill } from "../../core/skill.ts";
import { extension, filePolicy } from "../../core/files.ts";
export type Input = string;
export type Output = File;
export const config = { ...filePolicy, timeoutMs: 18000 };
export const skill = defineSkill(
  "link-import",
  config,
  async (link: Input, limits, ctx): Promise<Output> => {
    let u: URL;
    try {
      u = new URL(link);
    } catch {
      throw Error("请输入公开的 HTTPS 文件直链。");
    }
    const request = ctx.fetch ?? fetch;
    if (u.protocol !== "https:" || u.username || u.password)
      throw Error("请输入公开的 HTTPS 文件直链。");
    let res: Response;
    try {
      res = await request(link, {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: ctx.signal
          ? AbortSignal.any([ctx.signal, AbortSignal.timeout(limits.timeoutMs)])
          : AbortSignal.timeout(limits.timeoutMs),
      });
      if (!res.ok) throw Error();
    } catch {
      ctx.signal?.throwIfAborted();
      res = await request("/api/import", {
        signal: ctx.signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ link }),
      });
    }
    if (!res.ok || !res.body)
      throw Error("无法获取文件，请检查链接权限，或下载后从本地上传。");
    const reader = res.body.getReader(),
      chunks: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if ((size += value.length) > limits.maxSize) {
        await reader.cancel();
        throw Error("文件超过 20 MB。");
      }
      chunks.push(new Uint8Array(value));
    }
    const type = res.headers.get("content-type") || "";
    if (type.includes("html"))
      throw Error("链接指向网页，请使用文件下载直链。");
    let name = decodeURIComponent(u.pathname.split("/").pop() || "讲义");
    if (
      !limits.allowed.split(",").includes("." + extension(name)) &&
      type.includes("pdf")
    )
      name += ".pdf";
    return new File(chunks, name, { type });
  },
);
