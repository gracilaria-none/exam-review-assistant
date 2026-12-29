import type { Attempt, Mastery } from "../../core/types.ts";
export type Input = {
  studyId: string;
  count: number;
  attempts: readonly Pick<
    Attempt,
    "studyId" | "at" | "pointIndex" | "correct"
  >[];
  weights?: readonly number[];
};
export type Output = Mastery;
