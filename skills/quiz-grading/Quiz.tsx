import { CheckCircle2, RotateCcw } from "lucide-react";
import type { Study } from "../../core/types.ts";
import { skill } from "./index.ts";
export function Quiz({
  study,
  question,
  setQuestion,
  update,
  onAnswer,
  more,
  review,
  showPoint,
}: {
  study: Study;
  question: number;
  setQuestion: (i: number) => void;
  update: (study: Study) => void;
  onAnswer: (index: number, chosen: number) => void;
  more?: () => void;
  review: () => void;
  showPoint: (index: number) => void;
}) {
  const { quiz, answers } = study;
  const q = quiz[question],
    answer = answers[question];
  return (
    <div className="quiz">
      {q ? (
        <>
          <div className="row sub">
            <span>
              第 {question + 1} / {quiz.length} 题
            </span>
            <span>{q.options.length ? "单选题" : "自评题"}</span>
          </div>
          <h3>{q.text}</h3>
          {(q.options.length ? q.options : ["查看参考答案"]).map((opt, i) => (
            <button
              key={i}
              disabled={answer != null}
              className={
                "option " +
                (answer != null
                  ? i === q.answer
                    ? "correct"
                    : i === answer
                      ? "wrong"
                      : ""
                  : "")
              }
              onClick={() => {
                const grade = skill.run({
                  quiz,
                  answers,
                  choice: { question, option: i },
                });
                onAnswer(question, i);
                update({ ...study, answers: grade.answers });
              }}
            >
              {q.options.length > 0 && <b>{"ABCD"[i]}</b>}
              {opt}
            </button>
          ))}
          {answer != null && (
            <div className="feedback">
              <strong>
                {!q.options.length
                  ? "参考答案"
                  : answer === q.answer
                    ? "回答正确"
                    : "正确答案为 " + "ABCD"[q.answer]}
              </strong>
              <p>{q.reason}</p>
              {q.pointIndex !== undefined && (
                <button
                  className="source"
                  onClick={() => showPoint(q.pointIndex!)}
                >
                  知识点 ·{" "}
                  {study.groups.flatMap((g) => g.points)[q.pointIndex]?.name}
                </button>
              )}
            </div>
          )}
          <div className="row actions">
            <button
              disabled={!question}
              className="minor"
              onClick={() => setQuestion(question - 1)}
            >
              上一题
            </button>
            <button
              className="primary"
              disabled={answer == null}
              onClick={() => setQuestion(question + 1)}
            >
              {question === quiz.length - 1 ? "查看结果" : "下一题"}
            </button>
          </div>
        </>
      ) : (
        <div className="score">
          <CheckCircle2 />
          <h2>自测完成</h2>

          <p>{skill.run({ quiz, answers }).summary}</p>
          <button className="minor" onClick={review}>
            查看答题记录
          </button>
          {more && (
            <button className="minor" onClick={more}>
              练习未测知识点
            </button>
          )}
          <button className="minor" onClick={() => setQuestion(0)}>
            回顾答题
          </button>
          <button
            className="primary"
            onClick={() => {
              update({ ...study, answers: [], roundId: crypto.randomUUID() });
              setQuestion(0);
            }}
          >
            <RotateCcw />
            重新自测
          </button>
        </div>
      )}
    </div>
  );
}
