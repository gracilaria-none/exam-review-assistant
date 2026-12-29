import { skill as exportMap } from "../skills/map-export/index.ts";
import { skill as mistakes } from "../skills/mistake-review/index.ts";
import { skill as mastery } from "../skills/mastery/index.ts";
import { skill as linkQuestions } from "../skills/question-link/index.ts";
import { skill as memory } from "../skills/memory/index.ts";
import { skill as file } from "../skills/file-import/index.ts";
import { skill as link } from "../skills/link-import/index.ts";
import { skill as parser } from "../skills/document-parser/index.ts";
import { skill as lecture } from "../skills/lecture-check/index.ts";
import { skill as knowledge } from "../skills/knowledge/index.ts";
import { skill as map } from "../skills/mind-map/index.ts";
import { skill as trace } from "../skills/source-tracing/index.ts";
import { skill as generator } from "../skills/quiz-generator/index.ts";
import { skill as grading } from "../skills/quiz-grading/index.ts";
import { skill as history } from "../skills/history/index.ts";
import type { Context } from "./skill.ts";

export const skills = {
  [exportMap.id]: exportMap,
  [mistakes.id]: mistakes,
  [mastery.id]: mastery,
  [linkQuestions.id]: linkQuestions,
  [memory.id]: memory,
  [file.id]: file,
  [link.id]: link,
  [parser.id]: parser,
  [lecture.id]: lecture,
  [knowledge.id]: knowledge,
  [map.id]: map,
  [trace.id]: trace,
  [generator.id]: generator,
  [grading.id]: grading,
  [history.id]: history,
};
type Registry = typeof skills;
export type SkillId = keyof Registry;
type Handler<K extends SkillId> = Registry[K]["run"];
export type Handlers = { [K in SkillId]: Handler<K> };

// Look up the handler by its literal ID so the caller keeps its argument and return types.
export function createDispatcher(overrides: Partial<Handlers> = {}) {
  return function dispatch<K extends SkillId>(
    id: K,
    input: Parameters<Handler<K>>[0],
    context: Context = {},
  ): ReturnType<Handler<K>> {
    context.signal?.throwIfAborted();
    const run = (overrides[id] ?? skills[id].run) as (
      value: Parameters<Handler<K>>[0],
      context: Context,
    ) => ReturnType<Handler<K>>;
    return run(input, context);
  };
}
export const dispatch = createDispatcher();
