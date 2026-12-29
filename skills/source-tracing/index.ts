import { defineSkill } from "../../core/skill.ts";
import type { Section } from "../../core/types.ts";
export type Input = { sections: readonly Section[]; source: number };
export type Output = Section | null;
export const config = { missingLabel: "未找到原文" };
export const skill = defineSkill(
  "source-tracing",
  config,
  ({ sections, source }: Input): Output =>
    Number.isInteger(source) && source >= 0 ? (sections[source] ?? null) : null,
);
