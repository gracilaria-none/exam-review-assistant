import { defineSkill } from "../../core/skill.ts";
import { extension, filePolicy } from "../../core/files.ts";
import type { DocumentInput } from "../../core/types.ts";
export type Input = File;
export type Output = DocumentInput;
export const config = filePolicy;
export const skill = defineSkill(
  "file-import",
  config,
  async (file: Input, limits, ctx): Promise<Output> => {
    const ext = extension(file.name);
    if (!limits.allowed.split(",").includes("." + ext))
      throw Error("暂不支持此功能");
    if (file.size > limits.maxSize) throw Error("文件超过 20 MB，请分段导入。");
    const bytes = new Uint8Array(await file.arrayBuffer());
    ctx.signal?.throwIfAborted();
    return { name: file.name, ext, bytes };
  },
);
