import { useState } from "react";
import type { Attempt } from "../../core/types.ts";
import { skill, config } from "./index.ts";

export function Records({
  attempts,
  studyId,
  select,
  points,
  initialPoint,
}: {
  attempts: Attempt[];
  studyId?: string;
  select?: (i: number) => void;
  points?: string[];
  initialPoint?: number;
}) {
  const [wrongOnly, setWrong] = useState(false);
  const [point, setPoint] = useState(initialPoint);
  const [limit, setLimit] = useState(config.pageSize);
  const { items, total, wrong, right } = skill.run({
    attempts,
    studyId,
    pointIndex: point,
    wrongOnly,
    limit,
  });
  return (
    <section className="recall">
      <div className="row filters">
        <div className="filter-buttons">
          <button aria-pressed={!wrongOnly} onClick={() => setWrong(false)}>
            全部记录 {total}
          </button>
          <button aria-pressed={wrongOnly} onClick={() => setWrong(true)}>
            错题回顾 {wrong}
          </button>
        </div>
        {points && (
          <select
            aria-label="筛选知识点"
            value={point ?? ""}
            onChange={(e) => {
              setPoint(
                e.target.value === "" ? undefined : Number(e.target.value),
              );
              setLimit(config.pageSize);
            }}
          >
            <option value="">全部知识点</option>
            {points.map((p, i) => (
              <option key={i} value={i}>
                {i + 1}. {p}
              </option>
            ))}
          </select>
        )}
      </div>
      <small>
        答对 {right} 次 · 答错 {wrong} 次 · 自评 {total - right - wrong} 次
      </small>
      {!items.length && (
        <p className="empty">
          {wrongOnly
            ? "暂无错题。"
            : "暂无答题记录，完成自测后会在这里保留每次作答。"}
        </p>
      )}
      {items.map((a) => {
        const q = a.question;
        const status =
          a.correct === null ? "自评" : a.correct ? "正确" : "错误";
        const answer = (i: number) => "ABCD"[i] + " · " + q.options[i];
        return (
          <article className="attempt" key={a.id}>
            <div className="row">
              <b
                style={{
                  color:
                    a.correct === false
                      ? "#b83248"
                      : a.correct
                        ? "#08785e"
                        : "#646885",
                }}
              >
                {status}
              </b>
              <time>
                {a.at
                  ? new Date(a.at).toLocaleString("zh-CN", { hour12: false })
                  : "旧版记录"}
              </time>
            </div>
            {!studyId && <small>{a.title}</small>}
            <h3>{q.text}</h3>
            {q.options.length > 0 && (
              <>
                <p>我的答案　{answer(a.chosen)}</p>
                <p>正确答案　{answer(q.answer)}</p>
              </>
            )}
            <details>
              <summary>查看选项与解析</summary>
              {q.options.map((_, i) => (
                <p key={i}>{answer(i)}</p>
              ))}
              <p>{q.reason}</p>
            </details>
            {a.pointIndex !== null && select ? (
              <button className="source" onClick={() => select(a.pointIndex!)}>
                知识点 · {a.pointName}
              </button>
            ) : (
              <small>知识点 · {a.pointName}</small>
            )}
          </article>
        );
      })}
      {limit < (wrongOnly ? wrong : total) && (
        <button
          className="minor"
          onClick={() => setLimit(limit + config.pageSize)}
        >
          加载更多
        </button>
      )}
    </section>
  );
}
