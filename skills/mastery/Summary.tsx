import type { Mastery } from "../../core/types.ts";
import { config } from "./config.ts";
export function Summary({ report }: { report: Mastery }) {
  return (
    <section className="panel mastery" aria-label="掌握度统计">
      <div className="metric">
        <div className="row">
          <span>整体掌握度</span>
          <strong>{report.overall}%</strong>
        </div>
        <progress aria-label="整体掌握度" max={100} value={report.overall} />
      </div>
      <div className="metric">
        <div className="row">
          <span>测试覆盖率</span>
          <strong>{report.coverage}%</strong>
        </div>
        <progress aria-label="测试覆盖率" max={100} value={report.coverage} />
      </div>
      <details>
        <summary>
          已测 {report.tested} / {report.points.length} 个知识点 · 计算规则
        </summary>
        <p>
          每个知识点最近 {config.weights.length}{" "}
          次客观题按从新到旧的顺序，权重为 {config.weights.join("、")}
          。掌握度为答对权重占实际总权重的比例。整体取全部知识点的平均值，未测试按
          0 计。手动标记和自评题不计分。
        </p>
        <div className="legend">
          {[...config.levels, config.untested].map((level) => (
            <span key={level.label} style={{ color: level.color }}>
              {level.label}
              {"min" in level ? " ≥ " + level.min + "%" : ""}
            </span>
          ))}
        </div>
      </details>
    </section>
  );
}
