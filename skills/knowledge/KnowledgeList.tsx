import { CheckCircle2, Circle } from "lucide-react";
import type { Study, MapModel, Mastery } from "../../core/types.ts";
import type { ReactNode } from "react";

export function KnowledgeList({
  study,
  model,
  update,
  renderSource,
  mastery,
  review,
}: {
  study: Study;
  model: MapModel;
  mastery: Mastery;
  review: (i: number) => void;
  update: (s: Study) => void;
  renderSource: (index: number) => ReactNode;
}) {
  return (
    <div className="list">
      <div className="row sub">
        <span>
          手动标记 {study.checked.length} / {model.count}
        </span>
        <progress value={study.checked.length} max={model.count} />
      </div>
      {model.branches.map((g, i) => (
        <section key={i}>
          <h3>{g.name}</h3>
          {g.points.map((p) => {
            const { index: idx, done } = p;
            const stat = mastery.points[idx];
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
                  <button
                    className="point-stat"
                    style={{ color: stat.color }}
                    onClick={() => review(idx)}
                  >
                    {stat.score === null
                      ? "未测试"
                      : stat.score + "% · " + stat.label}{" "}
                    · 答对 {stat.right} / {stat.total} 次
                  </button>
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
