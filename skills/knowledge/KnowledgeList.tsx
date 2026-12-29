import { CheckCircle2, Circle } from "lucide-react";
import type { Study, MapModel } from "../../core/types.ts";
import type { ReactNode } from "react";

export function KnowledgeList({
  study,
  model,
  update,
  renderSource,
}: {
  study: Study;
  model: MapModel;
  update: (s: Study) => void;
  renderSource: (index: number) => ReactNode;
}) {
  return (
    <div className="list">
      <div className="row sub">
        <span>
          已掌握 {study.checked.length} / {model.count}
        </span>
        <progress value={study.checked.length} max={model.count} />
      </div>
      {model.branches.map((g, i) => (
        <section key={i}>
          <h3>{g.name}</h3>
          {g.points.map((p) => {
            const { index: idx, done } = p;
            return (
              <div
                className={"point" + (done ? " done" : "")}
                key={idx}
                id={"point" + idx}
              >
                <button
                  className="icon"
                  aria-label={done ? "取消掌握" : "标记掌握"}
                  aria-pressed={done}
                  onClick={() =>
                    update({
                      ...study,
                      checked: done
                        ? study.checked.filter((x) => x !== idx)
                        : [...study.checked, idx],
                    })
                  }
                >
                  {done ? <CheckCircle2 /> : <Circle />}
                </button>
                <div>
                  <strong>{p.name}</strong>
                  <p>{p.detail}</p>

                  {renderSource(p.source)}
                </div>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
