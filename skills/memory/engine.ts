import type { Attempt } from "../../core/types.ts";
import type { Input, Output, Answer } from "./types.ts";
export function snapshot({ study, index, chosen, at }: Answer): Attempt {
  const question = study.quiz[index];
  if (
    !question ||
    !Number.isInteger(chosen) ||
    chosen < 0 ||
    chosen >= Math.max(1, question.options.length)
  )
    throw new RangeError("无效答题");
  const point = study.groups.flatMap((g) => g.points)[
    question.pointIndex ?? -1
  ];
  return {
    id: JSON.stringify([study.id, study.roundId ?? "legacy", index]),
    studyId: study.id,
    title: study.title,
    at,
    pointIndex: point ? question.pointIndex! : null,
    pointName: point?.name ?? "未关联",
    question: structuredClone(question),
    chosen,
    correct: question.options.length ? chosen === question.answer : null,
  };
}
export async function execute(input: Input): Output {
  if (input.kind === "list") return input.store.list();
  if (input.kind === "save") await input.store.save(input.attempt);
  else await input.store.remove(input.studyId);
  return [];
}
