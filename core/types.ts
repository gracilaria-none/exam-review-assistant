export type Section = { loc: string; text: string };
export type Point = { name: string; detail: string; source: number };
export type Group = { name: string; points: Point[] };
export type Question = {
  text: string;
  options: string[];
  answer: number;
  reason: string;
};
export type Review = { title: string; groups: Group[]; quiz: Question[] };
export type Study = Review & {
  file: string;
  sections: Section[];
  method: string;
  id: string;
  checked: number[];
  answers: number[];
};

export type DocumentInput = { name: string; ext: string; bytes: Uint8Array };
export type Outline = Pick<Review, "title" | "groups">;
export type Sample = { source: number; text: string };

export type Leaf = Point & { index: number; done: boolean };
export type MapModel = {
  branches: { name: string; tone: number; points: Leaf[] }[];
  count: number;
};
