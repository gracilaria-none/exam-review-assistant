import { dispatch } from "./registry.ts";
import type { Context } from "./skill.ts";
import type { Review, Section, Study, Sample } from "./types.ts";
import { sampleText } from "../skills/knowledge/sample.ts";

export function localReview(
  sections: Section[],
  file: string,
  run = dispatch,
): Review | null {
  if (run("lecture-check", sections) !== "lecture") return null;
  return extractLocal(sections, file, run);
}
function extractLocal(
  sections: Section[],
  file: string,
  run: typeof dispatch,
): Review | null {
  const outline = run("knowledge", { sections, file });
  return outline
    ? { ...outline, quiz: run("quiz-generator", outline.groups) }
    : null;
}
type RequestInput =
  | { file: File; link?: never }
  | { link: string; file?: never };
type Options = Context & { ai: boolean; run?: typeof dispatch };

async function analyze(data: Sample[], ctx: Context) {
  try {
    const response = await (ctx.fetch ?? fetch)("/api/review", {
      method: "POST",
      signal: ctx.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (response.ok)
      return { result: (await response.json()) as Review | null, notice: "" };
    if (response.status === 429)
      return { notice: "今日 AI 额度已用完，已改用本地提取。" };
  } catch {
    ctx.signal?.throwIfAborted();
  }
  return { notice: "AI 服务暂不可用，已改用本地提取。" };
}

export async function prepareStudy(
  input: RequestInput,
  ctx: Options,
): Promise<{ study: Study; notice: string }> {
  const run = ctx.run ?? dispatch;
  ctx.progress?.(input.file ? "正在读取讲义" : "正在获取链接文件");
  const file = input.file ?? (await run("link-import", input.link.trim(), ctx));
  const data = await run("file-import", file, ctx);
  const sections = await run("document-parser", data, ctx);
  const verdict = run("lecture-check", sections, ctx);
  if (verdict === "rejected") throw Error("暂不支持此功能");
  let result: Review | null | undefined,
    notice = "",
    method = "本地提取";
  if (ctx.ai) {
    ctx.progress?.("DeepSeek 正在梳理知识点和自测题");
    const sample = sampleText(sections);
    const remote = await analyze(sample, ctx);
    ctx.signal?.throwIfAborted();
    notice = remote.notice;
    result = remote.result;
    if (result) {
      method = "DeepSeek";
      if (
        sample.length !== sections.length ||
        sample.some((s) => s.text.length < sections[s.source].text.length)
      )
        notice = "讲义较长，AI 已按原文顺序抽取部分内容分析。";
    }
  }
  // A null reply is an explicit rejection. Only an unavailable service triggers fallback.
  if (result === undefined && verdict === "lecture")
    result = extractLocal(sections, file.name, run);
  if (!result) throw Error("暂不支持此功能");
  return {
    notice,
    study: {
      ...result,
      file: file.name,
      id: crypto.randomUUID(),
      sections,
      method,
      checked: [],
      answers: [],
    },
  };
}
