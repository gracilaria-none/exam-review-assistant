export const attempts = [false, true, null, false].map((correct, at) => ({
  studyId: "a",
  pointIndex: at % 2,
  correct,
  at,
}));
