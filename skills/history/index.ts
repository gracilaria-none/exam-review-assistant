import { defineSkill } from "../../core/skill.ts";
import type { Study } from "../../core/types.ts";

type Action =
  | { kind: "load" }
  | { kind: "save"; study: Study; items: Study[] }
  | { kind: "delete"; id: string; items: Study[] };
export type Input = Action & { storage: Pick<Storage, "getItem" | "setItem"> };
export type Output = { items: Study[]; warning?: string };
export const config = { key: "zhiye.reviews.v1", limit: 8 };
export const skill = defineSkill(
  "history",
  config,
  (input: Input, { key, limit }): Output => {
    if (input.kind === "load") {
      try {
        const items: unknown = JSON.parse(input.storage.getItem(key) || "[]");
        if (!Array.isArray(items)) return { items: [] };
        return {
          items: items
            .filter(
              (s) =>
                s &&
                typeof s.id === "string" &&
                Array.isArray(s.groups) &&
                Array.isArray(s.checked) &&
                Array.isArray(s.sections) &&
                Array.isArray(s.quiz) &&
                Array.isArray(s.answers),
            )
            .slice(0, limit),
        };
      } catch {
        return { items: [] };
      }
    }
    const items =
      input.kind === "delete"
        ? input.items.filter((s) => s.id !== input.id)
        : [
            input.study,
            ...input.items.filter((s) => s.id !== input.study.id),
          ].slice(0, limit);
    try {
      input.storage.setItem(key, JSON.stringify(items));
      return { items };
    } catch {
      return {
        items,
        warning: "浏览器无法保存记录，本次更改仅在当前页面保留。",
      };
    }
  },
);
