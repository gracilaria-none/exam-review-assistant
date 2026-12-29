import type { Input, Output } from "./types.ts";
import type { config } from "./config.ts";

export function execute(
  { studyId, count, attempts, weights }: Input,
  rules: typeof config,
): Output {
  const w = weights ?? rules.weights;
  if (!w.length || w.some((x) => !Number.isFinite(x) || x <= 0))
    throw new RangeError("权重必须是正数");
  const buckets = Array.from(
    { length: count },
    () => [] as Input["attempts"][number][],
  );
  for (const a of attempts) {
    if (
      a.studyId === studyId &&
      a.pointIndex !== null &&
      typeof a.correct === "boolean"
    )
      buckets[a.pointIndex]?.push(a);
  }
  let sum = 0,
    tested = 0;
  const points = buckets.map((rows) => {
    rows.sort((a, b) => b.at - a.at);
    const total = rows.length,
      right = rows.filter((a) => a.correct).length;
    if (!total)
      return { ...rules.untested, score: null, total, right, wrong: 0 };
    let earned = 0,
      max = 0;
    rows.slice(0, w.length).forEach((a, i) => {
      max += w[i];
      if (a.correct) earned += w[i];
    });
    const raw = (earned / max) * 100;
    sum += raw;
    tested++;
    const score = Math.round(raw);
    const { label, color } = rules.levels.find((level) => score >= level.min)!;
    return { score, total, right, wrong: total - right, label, color };
  });
  return {
    points,
    overall: count ? Math.round(sum / count) : 0,
    tested,
    coverage: count ? Math.round((tested / count) * 100) : 0,
  };
}
