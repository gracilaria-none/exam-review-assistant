import { env } from "cloudflare:workers";
import { z } from "zod";
import { skill as lectureCheck } from "../../../skills/lecture-check/index.ts";
import { sampleLimits } from "../../../skills/knowledge/sample.ts";
import { analyzeLecture } from "../../../services/deepseek.ts";
import { quota } from "../../../services/quota.ts";
export async function POST(req: Request) {
  const fail = (status: number) => new Response(null, { status });
  if (
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 260000
  )
    return fail(400);
  if (
    req.headers.get("origin") &&
    new URL(req.url).origin !== req.headers.get("origin")
  )
    return fail(403);
  const key = env.DEEPSEEK_API_KEY;
  if (!key) return fail(503);
  try {
    const data = z
      .array(
        z.object({
          source: z.number().int().min(0).max(4999),
          text: z.string().min(1),
        }),
      )
      .min(1)
      .max(sampleLimits.sections)
      .parse(await req.json());
    if (data.reduce((n, x) => n + x.text.length, 0) > sampleLimits.characters)
      return fail(413);

    if (lectureCheck.run(data) === "rejected") return Response.json(null);
    if (!(await quota(req, env.DB))) return fail(429);
    const result = await analyzeLecture(data, key).catch(() => undefined);
    if (result === undefined) return fail(502);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return fail(err instanceof z.ZodError ? 422 : 502);
  }
}
