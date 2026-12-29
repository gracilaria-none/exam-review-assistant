import type { Group, Question } from "../../core/types.ts";
import { defineSkill } from "../../core/skill.ts";
export type Input = Group[];
export type Output = Question[];
export const config = { maxQuestions: 8, maxDistractors: 3 };
export const skill = defineSkill(
  "quiz-generator",
  config,
  (groups: Input, limits): Output => {
    const points = groups.flatMap((g) => g.points);
    return points.slice(0, limits.maxQuestions).map((p, i) => {
      const options = [
        ...new Set(points.map((x) => x.name).filter((name) => name !== p.name)),
      ].slice(0, limits.maxDistractors);
      if (!options.length)
        return {
          pointIndex: i,
          text: "请回忆「" + p.name + "」的含义，再对照原文自评。",
          options: [],
          answer: 0,
          reason: p.detail,
        };
      const answer = (i * 3 + 1) % (options.length + 1);
      options.splice(answer, 0, p.name);
      return {
        pointIndex: i,
        text:
          "下列哪一项与这段讲义对应？\n" +
          p.detail.replaceAll(p.name, "______"),
        options,
        answer,
        reason: p.detail,
      };
    });
  },
);
