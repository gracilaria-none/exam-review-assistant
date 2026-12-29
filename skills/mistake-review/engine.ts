import type { Input, Output } from "./types.ts";
import type { config } from "./config.ts";
export function execute(
  { attempts, studyId, pointIndex, wrongOnly, limit }: Input,
  rules: typeof config,
): Output {
  const rows = attempts.filter(
    (a) =>
      (studyId === undefined || a.studyId === studyId) &&
      (pointIndex === undefined || pointIndex === a.pointIndex),
  );
  const wrong = rows.filter((a) => a.correct === false);
  return {
    items: (wrongOnly ? wrong : rows)
      .sort((a, b) => b.at - a.at)
      .slice(0, limit ?? rules.pageSize),
    total: rows.length,
    wrong: wrong.length,
    right: rows.filter((a) => a.correct === true).length,
  };
}
