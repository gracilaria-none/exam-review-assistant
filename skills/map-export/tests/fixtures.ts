const points = Array.from({ length: 24 }, (_, index) => ({
  index,
  name: "节点" + index + "号",
  detail: "",
  source: index,
  done: false,
}));
export const data = {
  title: "A & B <测试>",
  model: {
    count: points.length,
    branches: [{ name: "一组", tone: 0, points }],
  },
  mastery: {
    points: points.map(() => ({
      score: 80,
      label: "基本掌握",
      color: "#275bc0",
      wrong: 1,
      right: 4,
      total: 5,
    })),
    overall: 80,
    tested: points.length,
    coverage: 100,
  },
};
