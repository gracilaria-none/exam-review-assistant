export const groups = [
  {
    name: "章节",
    points: ["A", "B", "C"].map((name, source) => ({
      name,
      source,
      detail: "关于" + name,
    })),
  },
];
export const quiz = [0, 1, 2].map((pointIndex) => ({
  pointIndex,
  text: "?",
  options: ["A", "B", "C"],
  answer: pointIndex,
  reason: "解释",
}));
