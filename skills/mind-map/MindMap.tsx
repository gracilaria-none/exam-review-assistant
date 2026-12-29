import type { ReactNode } from "react";
import type { Mastery } from "../../core/types.ts";
import { Check } from "lucide-react";
import type { Output } from "./index.ts";
export function MindMap({
  title,
  model,
  select,
  mastery,
  download,
}: {
  title: string;
  model: Output;
  mastery: Mastery;
  download: ReactNode;
  select: (index: number) => void;
}) {
  return (
    <>
      <div className="row sub map-tools">
        <span>
          {model.branches.length} 个主题 · {model.count} 个知识点
        </span>
        {download}
      </div>
      <div className="map">
        <div className="root">{title}</div>
        <div className="branches">
          {model.branches.map((g, i) => (
            <div className={"branch tone" + g.tone} key={i}>
              <strong>{g.name}</strong>
              <div className="leaves">
                {g.points.map((p, j) => (
                  <button key={j} onClick={() => select(p.index)}>
                    <span>{p.name}</span>
                    <b
                      className="mark"
                      style={{ color: mastery.points[p.index].color }}
                      title={mastery.points[p.index].label}
                    >
                      {mastery.points[p.index].score === null
                        ? "未测"
                        : mastery.points[p.index].score + "%"}
                    </b>
                    {p.done && <Check />}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
