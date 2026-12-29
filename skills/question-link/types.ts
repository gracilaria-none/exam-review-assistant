import type { Group, Question } from "../../core/types.ts";
export type Input = {
  groups: Group[];
  quiz: Question[];
  retainedSources?: ReadonlySet<number>;
};
export type Output = { groups: Group[]; quiz: Question[] };
