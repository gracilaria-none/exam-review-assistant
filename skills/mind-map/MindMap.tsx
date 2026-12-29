import { Check } from "lucide-react";
import type { Output } from "./index.ts";
export function MindMap({
  title,
  model,
  select,
}: {
  title: string;
  model: Output;
  select: (index: number) => void;
}) {
  return (
    <>
      <div className="row sub">
        <span>
          {model.branches.length} 个主题 · {model.count} 个知识点
        </span>
        <span>点击知识点查看详解</span>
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
                    {p.name}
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
