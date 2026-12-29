import { defineSkill } from "../../core/skill.ts";
import { config } from "./config.ts";
import { execute } from "./engine.ts";
export { config };
export type { Input, Output } from "./types.ts";
export const skill = defineSkill("memory", config, execute);
export { snapshot } from "./engine.ts";
export { createStore } from "./indexedDB.ts";
