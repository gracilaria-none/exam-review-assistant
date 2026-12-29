import { defineSkill } from "../../core/skill.ts";
import type { Group, MapModel } from "../../core/types.ts";

export type Input = { groups: Group[]; checked: number[] };
export type Output = MapModel;
export const config = { tones: 3 };
export const skill = defineSkill(
  "mind-map",
  config,
  ({ groups, checked }: Input, options): Output => {
    const done = new Set(checked);
    let index = 0;
    const branches = groups.map((group, i) => ({
      name: group.name,
      tone: i % options.tones,
      points: group.points.map((point) => {
        const id = index++;
        return { ...point, index: id, done: done.has(id) };
      }),
    }));
    return { branches, count: index };
  },
);
