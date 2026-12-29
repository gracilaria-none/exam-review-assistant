import type { Group, Section, Outline } from "../../core/types.ts";
import { defineSkill } from "../../core/skill.ts";
export type Input = { sections: Section[]; file: string };
export type Output = Outline | null;
export const config = { groupSize: 5, maxPoints: 24, detailLength: 320 };
const strip = (s: string) =>
  s
    .replace(/^[#*>\s\-•]+/, "")
    .replace(/\*\*|__/g, "")
    .trim();

export const skill = defineSkill(
  "knowledge",
  config,
  ({ sections, file }: Input, limits): Output => {
    const lines = sections
      .flatMap(({ text }, source) =>
        (file.toLowerCase().endsWith(".pdf")
          ? text.replace(/(?<=[\u4e00-\u9fff，、])\n(?=[\u4e00-\u9fff])/g, "")
          : text
        )
          .split(/\n|(?<=[。！？])\s*/)
          .map((s) => ({
            text: strip(s),
            source,
            heading: /^#{1,5}\s|^第.+[章节讲]/.test(s),
          })),
      )
      .filter((x) => x.text);
    const title = (
      lines[0]?.text.length <= 30 ? lines[0].text : file.replace(/\.[^.]+$/, "")
    ).slice(0, 40);
    const groups: Group[] = [];
    let topic = "",
      prev = "";
    for (const line of lines) {
      const text = line.text;
      if (
        line.heading ||
        text.length < 7 ||
        (!/[，。；：:,.!?]/.test(text) && text.length <= 14)
      ) {
        if (text !== title) {
          topic = text.slice(0, 28);
          prev = text;
        }
        continue;
      }
      const phrase = text
        .split(
          /[:：，,。]|(?:是指|是由|是一|指的是|称为|用于|包括|可以|表示|分为|通过|是)|\s(?:is|are|means)\s/i,
        )[0]
        .trim();
      const name = (
        phrase.length >= 2 && phrase.length <= 22
          ? phrase
          : prev || text.slice(0, 16)
      ).replace(/^\d+[.、]\s*/, "");
      prev = "";
      if (!name || groups.some((g) => g.points.some((p) => p.name === name)))
        continue;
      const heading = topic || "核心知识";
      let group = groups.at(-1);
      if (
        !group ||
        group.name !== heading ||
        group.points.length >= limits.groupSize
      ) {
        group = { name: heading, points: [] };
        groups.push(group);
      }
      group.points.push({
        name,
        source: line.source,
        detail: text.slice(0, limits.detailLength),
      });
      if (groups.flatMap((g) => g.points).length >= limits.maxPoints) break;
    }
    if (!groups.length) return null;
    return { title, groups };
  },
);
