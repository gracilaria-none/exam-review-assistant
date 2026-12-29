import { useState } from "react";
import {
  ChevronLeft,
  FolderOpen,
  Network,
  ListChecks,
  ClipboardCheck,
  History,
} from "lucide-react";
import { SourceLink } from "../skills/source-tracing/SourceLink";
import { MindMap } from "../skills/mind-map/MindMap";
import { KnowledgeList } from "../skills/knowledge/KnowledgeList";
import { Quiz } from "../skills/quiz-grading/Quiz";
import { dispatch } from "../core/registry.ts";
import { Summary } from "../skills/mastery/Summary";
import { DownloadMap } from "../skills/map-export/Download";
import { Records } from "../skills/mistake-review/Records";
import { snapshot } from "../skills/memory/index.ts";
import { extraQuestions } from "../core/practice.ts";
import type { Study, Section, Attempt } from "../core/types.ts";
const modes = ["思维导图", "知识点列表", "自测题", "答题记录"];

export function ReviewPanel({
  study,
  reset,
  notice,
  update,
  showSource,
  attempts,
  remember,
}: {
  study: Study;
  attempts: Attempt[];
  remember: (a: Attempt) => void;
  reset: () => void;
  notice: string;
  update: (s: Study) => void;
  showSource: (s: Section) => void;
}) {
  const [mode, setMode] = useState(0);
  const [question, setQuestion] = useState(0);
  const model = dispatch("mind-map", study);
  const [filter, setFilter] = useState<number>();
  const mastery = dispatch("mastery", {
    studyId: study.id,
    count: model.count,
    attempts,
  });
  const extra =
    mode === 2 && question === study.quiz.length
      ? extraQuestions(study, mastery)
      : [];
  function review(index?: number) {
    setFilter(index);
    setMode(3);
  }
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
      <Summary report={mastery} />
      <section className="panel lesson">
        <div className="tabs">
          {[Network, ListChecks, ClipboardCheck, History].map((Icon, i) => (
            <button
              key={i}
              className={mode === i ? "active" : ""}
              onClick={() => (i === 3 ? review() : setMode(i))}
            >
              <Icon />
              {modes[i]}
            </button>
          ))}
        </div>

        {mode === 0 ? (
          <MindMap
            title={study.title}
            model={model}
            select={select}
            mastery={mastery}
            download={
              <DownloadMap
                title={study.title}
                model={model}
                mastery={mastery}
              />
            }
          />
        ) : mode === 1 ? (
          <KnowledgeList
            mastery={mastery}
            review={review}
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
        ) : mode === 3 ? (
          <Records
            key={filter ?? "all"}
            attempts={attempts}
            studyId={study.id}
            select={select}
            initialPoint={filter}
            points={study.groups.flatMap((g) => g.points.map((p) => p.name))}
          />
        ) : (
          <Quiz
            showPoint={select}
            review={() => review()}
            onAnswer={(index, chosen) =>
              remember(snapshot({ study, index, chosen, at: Date.now() }))
            }
            more={
              extra.length
                ? () => {
                    update({ ...study, quiz: [...study.quiz, ...extra] });
                    setQuestion(study.quiz.length);
                  }
                : undefined
            }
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
