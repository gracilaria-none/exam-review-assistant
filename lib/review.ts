// Preserve the original public API for callers of the first edition.
export type { Point, Group, Question, Review, Study } from "../core/types.ts";
export { localReview as extract } from "../core/workflow.ts";
export { sampleText } from "../skills/knowledge/sample.ts";
export { isAssignment } from "../skills/lecture-check/index.ts";
import { skill as generator } from "../skills/quiz-generator/index.ts";
export const questions = generator.run;
