import {
  BookOpen,
  Microscope,
  Braces,
  ChartNoAxesCombined,
  ChevronRight,
} from "lucide-react";
import { examples } from "../lib/examples";
import type { Study } from "../core/types.ts";
const subjects = [Microscope, Braces, ChartNoAxesCombined];

export function Examples({
  history,
  open,
  busy,
}: {
  history: Study[];
  open: (s: Study) => void;
  busy: string;
}) {
  return (
    <section className="examples">
      <h2>
        <BookOpen />
        示例讲义
      </h2>
      <div className="cards">
        {examples.map((s, i) => {
          const Icon = subjects[i];
          return (
            <button
              disabled={!!busy}
              key={i}
              className={"card tone" + i}
              onClick={() => {
                open(history.find((h) => h.id === s.id) || s);
              }}
            >
              <span className="subject">
                <Icon />
              </span>
              <span>
                <strong>{s.title}</strong>
                <small>
                  {s.file.split(".").pop()?.toUpperCase()}
                  <b>·</b>
                  {s.sections.length} 个知识点
                </small>
              </span>
              <ChevronRight className="go" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
