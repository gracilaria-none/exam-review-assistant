import type { Section } from "../../core/types.ts";
export const sampleLimits = { sections: 800, characters: 48000 };
export function sampleText(sections: Section[]) {
  const count = Math.min(sampleLimits.sections, sections.length);
  const sample = Array.from({ length: count }, (_, i) => {
    const source = Math.round(
      (i * (sections.length - 1)) / Math.max(1, count - 1),
    );
    return { source, text: sections[source].text };
  });
  let remaining = sampleLimits.characters;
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
