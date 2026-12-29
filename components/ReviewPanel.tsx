import { useState } from "react";
import {
  ChevronLeft,
  FolderOpen,
  Network,
  ListChecks,
  ClipboardCheck,
} from "lucide-react";
import { SourceLink } from "../skills/source-tracing/SourceLink";
import { MindMap } from "../skills/mind-map/MindMap";
import { KnowledgeList } from "../skills/knowledge/KnowledgeList";
import { Quiz } from "../skills/quiz-grading/Quiz";
import { dispatch } from "../core/registry.ts";
import type { Study, Section } from "../core/types.ts";
const modes = ["思维导图", "知识点列表", "自测题"];

export function ReviewPanel({
  study,
  reset,
  notice,
  update,
  showSource,
}: {
  study: Study;
  reset: () => void;
  notice: string;
  update: (s: Study) => void;
  showSource: (s: Section) => void;
}) {
  const [mode, setMode] = useState(0);
  const [question, setQuestion] = useState(0);
  const model = dispatch("mind-map", study);
  function select(index: number) {
    setMode(1);
    requestAnimationFrame(() =>
      document
        .getElementById("point" + index)
        ?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  }
  return (
    <main className="results">
      <button className="back" onClick={reset}>
        <ChevronLeft />
        返回首页
      </button>
      <div className="row title">
        <div>
          <h1>{study.title}</h1>
          <p>
            {study.file}　·　{study.method}
          </p>
        </div>
        <button className="minor" onClick={reset}>
          <FolderOpen />
          导入新讲义
        </button>
      </div>
      {notice && <p className="notice">{notice}</p>}
      <section className="panel lesson">
        <div className="tabs">
          {[Network, ListChecks, ClipboardCheck].map((Icon, i) => (
            <button
              key={i}
              className={mode === i ? "active" : ""}
              onClick={() => setMode(i)}
            >
              <Icon />
              {modes[i]}
            </button>
          ))}
        </div>

        {mode === 0 ? (
          <MindMap title={study.title} model={model} select={select} />
        ) : mode === 1 ? (
          <KnowledgeList
            study={study}
            model={model}
            update={update}
            renderSource={(source) => (
              <SourceLink
                sections={study.sections}
                source={source}
                showSource={showSource}
              />
            )}
          />
        ) : (
          <Quiz
            study={study}
            question={question}
            setQuestion={setQuestion}
            update={update}
          />
        )}
      </section>
    </main>
  );
}
