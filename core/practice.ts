import type { Study, Mastery } from "./types.ts";
import { dispatch } from "./registry.ts";

// Put uncovered points first while retaining the other points as distractors.
export function extraQuestions(study: Study, report: Mastery) {
  const points = study.groups.flatMap((g) => g.points);
  const order = points
    .map((_, i) => i)
    .sort((a, b) => report.points[a].total - report.points[b].total);
  const count = report.points.length - report.tested;
  if (!count || points.length < 2) return [];
  return dispatch("quiz-generator", [
    { name: study.title, points: order.map((i) => points[i]) },
  ])
    .slice(0, count)
    .filter((q) => q.options.length > 0)
    .map((q) => ({ ...q, pointIndex: order[q.pointIndex!] }));
}
