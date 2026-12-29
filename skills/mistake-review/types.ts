import type { Attempt } from "../../core/types.ts";
export type Input = {
  attempts: readonly Attempt[];
  studyId?: string;
  pointIndex?: number;
  wrongOnly?: boolean;
  limit?: number;
};
export type Output = {
  items: Attempt[];
  total: number;
  wrong: number;
  right: number;
};
