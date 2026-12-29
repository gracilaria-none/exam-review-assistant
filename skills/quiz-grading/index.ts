import { defineSkill } from "../../core/skill.ts";
import type { Question } from "../../core/types.ts";
export type Input = {
  quiz: Question[];
  answers: number[];
  choice?: { question: number; option: number };
};
export type Output = {
  answers: number[];
  correct: number;
  total: number;
  summary: string;
};
export const config = { allowChange: false, selfReviewLabel: "已完成自评" };
export const skill = defineSkill(
  "quiz-grading",
  config,
  ({ quiz, answers, choice }: Input, rules): Output => {
    const next = answers.slice();
    if (choice) {
      const { question, option } = choice;
      const item = quiz[question];
      if (
        !item ||
        !Number.isInteger(option) ||
        option < 0 ||
        option >= Math.max(1, item.options.length)
      )
        throw RangeError("无效的题目或选项");
      if (rules.allowChange || next[question] == null) next[question] = option;
    }
    let total = 0,
      correct = 0;
    quiz.forEach((q, i) => {
      if (!q.options.length) return;
      total++;
      if (next[i] === q.answer) correct++;
    });
    return {
      answers: next,
      total,
      correct,
      summary: total
        ? "答对 " + correct + " / " + total + " 题"
        : rules.selfReviewLabel,
    };
  },
);
