import type { Attempt, Study } from "../../core/types.ts";
export type Store = {
  list(): Promise<Attempt[]>;
  save(a: Attempt): Promise<void>;
  remove(studyId: string): Promise<void>;
};
export type Input = { store: Store } & (
  | { kind: "list" }
  | { kind: "save"; attempt: Attempt }
  | { kind: "delete"; studyId: string }
);
export type Output = Promise<Attempt[]>;
export type Answer = {
  study: Study;
  index: number;
  chosen: number;
  at: number;
};
