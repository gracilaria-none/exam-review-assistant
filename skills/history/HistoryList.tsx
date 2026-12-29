import { Trash2 } from "lucide-react";
import type { Study } from "../../core/types.ts";
import { config } from "./index.ts";
export function HistoryList({
  history,
  open,
  remove,
}: {
  history: Study[];
  open: (s: Study) => void;
  remove: (id: string) => void;
}) {
  return (
    <>
      {history.length ? (
        history.map((h) => (
          <div className="row record" key={h.id}>
            <button onClick={() => open(h)}>
              <strong>{h.title}</strong>
              <small>
                {h.method} · 已掌握 {h.checked.length} /{" "}
                {h.groups.flatMap((g) => g.points).length}
              </small>
            </button>
            <button
              className="icon"
              aria-label={"删除" + h.title}
              onClick={() => remove(h.id)}
            >
              <Trash2 />
            </button>
          </div>
        ))
      ) : (
        <p>
          还没有复习记录。导入讲义或打开示例后，最近的 {config.limit}
          份记录会保存在此浏览器中。
        </p>
      )}
    </>
  );
}
