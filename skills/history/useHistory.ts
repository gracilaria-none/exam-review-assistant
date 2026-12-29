import { useState } from "react";
import type { Study } from "../../core/types.ts";
import { skill, type Input } from "./index.ts";
// Delay access to the browser storage getter until inside the skill's try/catch.
const storage = {
  getItem: (key: string) => window.localStorage.getItem(key),
  setItem: (key: string, value: string) =>
    window.localStorage.setItem(key, value),
};
export function useHistory(warn: (message: string) => void) {
  // Records are only displayed after the user opens the history dialog.
  const [history, setHistory] = useState<Study[]>(() =>
    typeof window === "undefined"
      ? []
      : skill.run({ kind: "load", storage }).items,
  );
  function apply(input: Input) {
    const { items, warning } = skill.run(input);
    setHistory(items);
    if (warning) warn(warning);
  }
  return {
    history,
    save: (study: Study) =>
      apply({ kind: "save", items: history, study, storage }),
    remove: (id: string) =>
      apply({ kind: "delete", id, storage, items: history }),
  };
}
