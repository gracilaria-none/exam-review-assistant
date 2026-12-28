import type { Section } from "./read";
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
export function isAssignment(sections: Section[]) {
  const text = sections
    .slice(0, 30)
    .map((s) => s.text)
    .join("\n");
  return (
    /课后作业|任务书|作业要求/.test(text) &&
    /提交内容|提交方式|代码与发布|评分标准/.test(text)
  );
}
const strip = (s: string) =>
  s
    .replace(/^[#*>\s\-•]+/, "")
    .replace(/\*\*|__/g, "")
    .trim();
export function extract(sections: Section[], file: string): Review | null {
  const full = sections.map((s) => s.text).join("\n");
  if (
    isAssignment(sections) ||
    /发票号码|签订合同|个人简历|收款单位|购物清单|送货单|订单编号|invoice number/i.test(
      full,
    )
  )
    return null;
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
  const terms =
    full.match(
      /原理|性质|定义|理论|概念|特点|公式|定理|课程|讲义|学习目标|算法|函数|方程|表示|是指|称为|分为|指的是|组成|作用|例如|包括|特征|机制|模型|因素|方法|细胞|过程|通过|等于|用于|可以|规律|结构|是一|是由|\b(?:lecture|definition|theory|example|means|refers to|is a|algorithm|chapter|concept)\b/gi,
    ) || [];
  if (
    full.length < 36 ||
    (!terms.length && lines.filter((x) => x.heading).length < 2) ||
    (terms.length < 2 &&
      !/讲义|课程|学习目标|第.{1,6}[讲章]|lecture/i.test(full) &&
      !lines.some((x) => x.heading))
  )
    return null;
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
    if (!group || group.name !== heading || group.points.length >= 5) {
      group = { name: heading, points: [] };
      groups.push(group);
    }
    group.points.push({
      name,
      source: line.source,
      detail: text.slice(0, 320),
    });
    if (groups.flatMap((g) => g.points).length >= 24) break;
  }
  if (!groups.length) return null;
  return { title, groups, quiz: questions(groups) };
}
export function questions(groups: Group[]): Question[] {
  const points = groups.flatMap((g) => g.points);
  return points.slice(0, 8).map((p, i) => {
    const options = points
      .filter((x) => x !== p)
      .slice(0, 3)
      .map((x) => x.name);
    if (!options.length)
      return {
        text: "请回忆「" + p.name + "」的含义，再对照原文自评。",
        options: [],
        answer: 0,
        reason: p.detail,
      };
    const answer = (i * 3 + 1) % (options.length + 1);
    options.splice(answer, 0, p.name);
    return {
      text:
        "下列哪一项与这段讲义对应？\n" + p.detail.replaceAll(p.name, "______"),
      options,
      answer,
      reason: p.detail,
    };
  });
}

export function sampleText(sections: Section[]) {
  const count = Math.min(800, sections.length);
  const sample = Array.from({ length: count }, (_, i) => {
    const source = Math.round(
      (i * (sections.length - 1)) / Math.max(1, count - 1),
    );
    return { source, text: sections[source].text };
  });
  let remaining = 48000;
  const caps = new Map<number, number>();
  sample
    .slice()
    .sort((a, b) => a.text.length - b.text.length)
    .forEach((s, i) => {
      const cap = Math.min(s.text.length, Math.floor(remaining / (count - i)));
      remaining -= cap;
      caps.set(s.source, cap);
    });
  return sample.map((s) => ({
    ...s,
    text: s.text.slice(0, caps.get(s.source)),
  }));
}
