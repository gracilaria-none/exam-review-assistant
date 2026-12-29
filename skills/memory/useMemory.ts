import { useEffect, useState, useRef } from "react";
import type { Attempt } from "../../core/types.ts";
import { createStore, skill } from "./index.ts";
import type { Input } from "./types.ts";

type Action =
  | Omit<Extract<Input, { kind: "save" }>, "store">
  | Omit<Extract<Input, { kind: "delete" }>, "store">
  | { kind: "list" };
async function run(action: Action) {
  return skill.run({ ...action, store: createStore(window.indexedDB) });
}
export function useMemory() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [warning, setWarning] = useState("");
  const removed = useRef(new Set<string>());
  useEffect(() => {
    let active = true;
    run({ kind: "list" })
      .then((saved) => {
        if (active)
          setAttempts((current) => {
            const ids = new Set(current.map((a) => a.id));
            return [
              ...current,
              ...saved.filter(
                (a) => !ids.has(a.id) && !removed.current.has(a.studyId),
              ),
            ];
          });
      })
      .catch(() => {
        if (active) setWarning("无法读取答题记忆，本次答题仅在当前页面保留。");
      });
    return () => {
      active = false;
    };
  }, []);
  function remember(attempt: Attempt) {
    setAttempts((prev) => [
      attempt,
      ...prev.filter((a) => a.id !== attempt.id),
    ]);
    void run({ kind: "save", attempt }).catch(() =>
      setWarning("答题记忆保存失败，本次答题仅在当前页面保留。"),
    );
  }
  function forget(studyId: string) {
    removed.current.add(studyId);
    setAttempts((prev) => prev.filter((a) => a.studyId !== studyId));
    void run({ kind: "delete", studyId }).catch(() =>
      setWarning("未能从浏览器删除答题记忆，请检查存储权限。"),
    );
  }
  return { attempts, remember, forget, warning };
}
