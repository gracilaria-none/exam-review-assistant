import { BookOpen } from "lucide-react";
import type { Section } from "../../core/types.ts";
import { skill } from "./index.ts";
export function SourceLink({
  sections,
  source,
  showSource,
}: {
  sections: Section[];
  source: number;
  showSource: (section: Section) => void;
}) {
  const section = skill.run({ sections, source });
  return section ? (
    <button className="source" onClick={() => showSource(section)}>
      <BookOpen />
      {section.loc}
    </button>
  ) : (
    <span>{skill.config.missingLabel}</span>
  );
}
export function SourceText({ section }: { section: Section }) {
  return (
    <>
      <h3>{section.loc}</h3>
      <p className="original">{section.text}</p>
    </>
  );
}
