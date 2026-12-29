import { defineSkill } from "../../core/skill.ts";
export type Input = ReadonlyArray<{ text: string }>;
export type Output = "rejected" | "uncertain" | "lecture";
export const config = { scanSections: 30, minLength: 36 };
export function isAssignment(sections: Input) {
  const text = sections
    .slice(0, config.scanSections)
    .map((s) => s.text)
    .join("\n");
  return (
    /课后作业|任务书|作业要求/.test(text) &&
    /提交内容|提交方式|代码与发布|评分标准/.test(text)
  );
}

export const skill = defineSkill(
  "lecture-check",
  config,
  (sections: Input, limits): Output => {
    const full = sections.map((s) => s.text).join("\n");
    if (
      isAssignment(sections) ||
      /发票号码|签订合同|个人简历|收款单位|购物清单|送货单|订单编号|invoice number/i.test(
        full,
      )
    )
      return "rejected";

    const headings = full
      .split(/\n|(?<=[。！？])\s*/)
      .filter((s) => /^#{1,5}\s|^第.+[章节讲]/.test(s)).length;
    const terms =
      full.match(
        /原理|性质|定义|理论|概念|特点|公式|定理|课程|讲义|学习目标|算法|函数|方程|表示|是指|称为|分为|指的是|组成|作用|例如|包括|特征|机制|模型|因素|方法|细胞|过程|通过|等于|用于|可以|规律|结构|是一|是由|\b(?:lecture|definition|theory|example|means|refers to|is a|algorithm|chapter|concept)\b/gi,
      ) || [];
    if (
      full.length < limits.minLength ||
      (!terms.length && headings < 2) ||
      (terms.length < 2 &&
        !/讲义|课程|学习目标|第.{1,6}[讲章]|lecture/i.test(full) &&
        headings === 0)
    )
      return "uncertain";

    return "lecture";
  },
);
