import type { Input, Output } from "./types.ts";
import type { config } from "./config.ts";

// Resolve indices against the original order, before removing unsupported AI citations.
export function execute(
  { groups, quiz, retainedSources }: Input,
  rules: typeof config,
): Output {
  const indices = new Map<number, number>();
  let oldIndex = 0;
  const valid = groups
    .map((group) => ({
      ...group,
      points: group.points.filter((point) => {
        const index = oldIndex++;
        if (retainedSources && !retainedSources.has(point.source)) return false;
        indices.set(index, indices.size);
        return true;
      }),
    }))
    .filter((group) => group.points.length);
  const points = valid.flatMap((g) => g.points);
  const linked: typeof quiz = [];
  for (const q of quiz) {
    let pointIndex =
      q.pointIndex === undefined ? undefined : indices.get(q.pointIndex);
    if (retainedSources && pointIndex === undefined) continue;
    if (q.pointIndex === undefined && rules.matchLegacy) {
      const matches = points.flatMap((p, i) =>
        p.detail === q.reason || p.name === q.options[q.answer] ? [i] : [],
      );
      if (matches.length === 1) pointIndex = matches[0];
    }
    linked.push({ ...q, pointIndex });
  }
  return { groups: valid, quiz: linked };
}
