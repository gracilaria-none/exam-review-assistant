"use client";
import { useEffect, useRef, useState } from "react";
import {
  History,
  CircleHelp,
  Link2,
  Upload,
  FileUp,
  ChevronRight,
  BookOpen,
  FolderOpen,
  Sparkles,
  ShieldCheck,
  X,
  LoaderCircle,
  Trash2,
  Network,
  ListChecks,
  ClipboardCheck,
  CheckCircle2,
  ChevronLeft,
  Circle,
  RotateCcw,
  Check,
  Microscope,
  Braces,
  ChartNoAxesCombined,
  TriangleAlert,
} from "lucide-react";
import { allowed, download, read, type Section } from "../lib/read";
import {
  isAssignment,
  extract,
  sampleText,
  type Study,
  type Review,
} from "../lib/review";
import { examples } from "../lib/examples";

const key = "zhiye.reviews.v1";
const modes = ["思维导图", "知识点列表", "自测题"];
const subjects = [Microscope, Braces, ChartNoAxesCombined];
function Cloud() {
  return (
    <svg
      className="cloud"
      width="100"
      height="72"
      viewBox="0 0 100 72"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 23q7 1 8 9 1-8 8-9-7-1-8-9-1 8-8 9M78 12q4 .5 5 6 1-5 5-6-4-1-5-6-1 5-5 6"
        fill="#ffbf42"
      />
      <circle cx="88" cy="46" r="3" fill="#a6a0ff" />
      <circle cx="10" cy="46" r="2" fill="#9891fc" />
      <path
        d="M35 57a15 15 0 0 1-3-30 20 20 0 0 1 39 5 13 13 0 0 1-1 25Z"
        fill="#dddafe"
        stroke="#8176ef"
        strokeWidth="2.3"
      />
      <path d="M37 56a14 14 0 0 1-5-26q5 21 39 23l-3 3Z" fill="#c2bcff" />
      <path
        d="M50 63V34m-11 11 11-11 11 11"
        stroke="white"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M50 63V34m-11 11 11-11 11 11"
        stroke="#6254e9"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function Modal({
  close,
  title,
  children,
}: {
  close: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <div className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export default function Home() {
  const [history, setHistory] = useState<Study[]>([]);
  const [study, setStudy] = useState<Study | null>(null);
  const [modal, setModal] = useState("");
  const [mode, setMode] = useState(0);
  const [question, setQuestion] = useState(0);
  const [source, setSource] = useState<Section>();
  const [ai, setAI] = useState(true);
  const [linkMode, setLinkMode] = useState(false);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const current = useRef<AbortController | null>(null);
  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch {}
  }, []);
  function save(next: Study[]) {
    setHistory(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setNotice("浏览器存储空间不足，本次进度仅在当前页面保留。");
    }
  }
  function update(s: Study) {
    setStudy(s);
    save([s, ...history.filter((h) => h.id !== s.id)].slice(0, 8));
  }
  function open(s: Study) {
    update(s);
    setMode(0);
    setQuestion(0);
    setModal("");
    setError("");
    window.scrollTo(0, 0);
  }
  function reset() {
    current.current?.abort();
    setStudy(null);
    setNotice("");
    setError("");
    setBusy("");
    setLink("");
    setModal("");
    window.scrollTo(0, 0);
  }
  async function load(file?: File) {
    if (busy) return;
    const controller = new AbortController();
    current.current = controller;
    const { signal } = controller;
    const stage = (s: string) => {
      if (!signal.aborted) setBusy(s);
    };
    setError("");
    setNotice("");
    stage(file ? "正在读取讲义" : "正在获取链接文件");
    try {
      file = file || (await download(link.trim()));
      const sections = await read(file, stage);
      if (signal.aborted) return;
      if (isAssignment(sections)) throw Error("暂不支持此功能");
      let result: Review | null | undefined,
        method = "本地提取";
      if (ai) {
        stage("DeepSeek 正在梳理知识点和自测题");
        const sample = sampleText(sections);
        const res = await fetch("/api/review", {
          method: "POST",
          signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sample),
        }).catch(() => null);
        if (signal.aborted) return;
        if (res?.ok) {
          result = await res.json();
          method = "DeepSeek";
          if (
            sample.length !== sections.length ||
            sample.some((s) => s.text.length < sections[s.source].text.length)
          )
            setNotice("讲义较长，AI 已按原文顺序抽取部分内容分析。");
        } else
          setNotice(
            res?.status === 429
              ? "今日 AI 额度已用完，已改用本地提取。"
              : "AI 服务暂不可用，已改用本地提取。",
          );
      }
      if (result === undefined) result = extract(sections, file.name);
      if (!result) throw Error("暂不支持此功能");
      if (!signal.aborted)
        open({
          ...result,
          id: crypto.randomUUID(),
          method,
          file: file.name,
          sections,
          checked: [],
          answers: [],
        });
    } catch (e) {
      if (!signal.aborted)
        setError(
          e instanceof Error && /[\u4e00-\u9fa5]/.test(e.message)
            ? e.message
            : "读取失败，请检查文件、链接格式或文档密码。",
        );
    } finally {
      stage("");
    }
  }
  const points = study?.groups.flatMap((g) => g.points) || [];
  const quiz = study?.quiz || [];
  const q = quiz[question],
    answer = study?.answers[question];
  function showSource(s: Section) {
    setSource(s);
    setModal("讲义原文");
  }
  return (
    <>
      <header>
        <div className="nav row">
          <button className="brand" onClick={reset}>
            <img src="/favicon.svg" alt="" width="39" height="39" />
            知页<span>考前复习助手</span>
          </button>
          <nav>
            <button onClick={() => setModal("复习记录")}>
              <History />
              复习记录
            </button>
            <button onClick={() => setModal("使用帮助")} aria-label="使用帮助">
              <CircleHelp />
              <span>使用帮助</span>
            </button>
          </nav>
        </div>
      </header>
      {!study ? (
        <main>
          <div className="hero">
            <div className="intro">
              <h1>
                考前复习，<em>心里有底</em>
              </h1>
              <p>导入讲义，一键生成思维导图、知识点和自测题。</p>
            </div>
            <img src="/study.svg" alt="" className="cat" />
          </div>
          <section className="panel uploader">
            <div className="row tools">
              <div className="tabs">
                {[FileUp, Link2].map((Icon, i) => (
                  <button
                    key={i}
                    disabled={!!busy}
                    className={linkMode === !!i ? "active" : ""}
                    onClick={() => {
                      setLinkMode(!!i);
                      setError("");
                    }}
                  >
                    <Icon />
                    {i ? "链接导入" : "上传文件"}
                  </button>
                ))}
              </div>
              <button
                className="ai"
                role="switch"
                aria-checked={ai}
                aria-label="AI 智能分析"
                disabled={!!busy}
                onClick={() => setAI(!ai)}
              >
                <Sparkles />
                <span>AI 智能分析</span>
                <i />
              </button>
            </div>
            <input
              type="file"
              ref={input}
              hidden
              accept={allowed}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) load(f);
              }}
            />
            {busy ? (
              <div className="drop" role="status">
                <LoaderCircle className="spin" />
                <h3>{busy}</h3>
                <button
                  className="minor"
                  onClick={() => {
                    current.current?.abort();
                    setBusy("");
                  }}
                >
                  取消
                </button>
              </div>
            ) : linkMode ? (
              <form
                className="drop"
                onSubmit={(e) => {
                  e.preventDefault();
                  load();
                }}
              >
                <Link2 className="big" />
                <h3>粘贴讲义链接</h3>
                <p>支持公开可访问的 HTTPS 文件直链，最大 20 MB</p>
                <div className="url">
                  <input
                    aria-label="讲义链接"
                    required
                    type="url"
                    placeholder="https://example.com/lecture.pdf"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                  />
                  <button className="primary">导入讲义</button>
                </div>
              </form>
            ) : (
              <div
                className={"drop file" + (drag ? " hover" : "")}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]);
                }}
                onClick={() => input.current?.click()}
              >
                <Cloud />
                <h3>{drag ? "松开以导入讲义" : "将讲义拖放到这里"}</h3>
                <p>支持 PDF、PPT / PPTX、DOCX、MD、TXT，最大 20 MB</p>
                <button className="primary">
                  <Upload />
                  选择文件
                </button>
              </div>
            )}
            {error && (
              <div role="alert" className="error">
                <TriangleAlert />
                {error}
              </div>
            )}
            <div className="privacy">
              <ShieldCheck />
              {ai
                ? "讲义文字交由 DeepSeek 分析，记录仅存本机"
                : "仅在本机提取知识点，不向 AI 发送内容"}
            </div>
          </section>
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
                      setNotice("");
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
        </main>
      ) : (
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
              <>
                <div className="row sub">
                  <span>
                    {study.groups.length} 个主题 · {points.length} 个知识点
                  </span>
                  <span>点击知识点查看详解</span>
                </div>
                <div className="map">
                  <div className="root">{study.title}</div>
                  <div className="branches">
                    {study.groups.map((g, i) => (
                      <div className={"branch tone" + (i % 3)} key={i}>
                        <strong>{g.name}</strong>
                        <div className="leaves">
                          {g.points.map((p, j) => (
                            <button
                              key={j}
                              onClick={() => {
                                setMode(1);
                                requestAnimationFrame(() =>
                                  document
                                    .getElementById("point" + points.indexOf(p))
                                    ?.scrollIntoView({
                                      behavior: "smooth",
                                      block: "center",
                                    }),
                                );
                              }}
                            >
                              {p.name}
                              {study.checked.includes(points.indexOf(p)) && (
                                <Check />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : mode === 1 ? (
              <div className="list">
                <div className="row sub">
                  <span>
                    已掌握 {study.checked.length} / {points.length}
                  </span>
                  <progress value={study.checked.length} max={points.length} />
                </div>
                {study.groups.map((g, i) => (
                  <section key={i}>
                    <h3>{g.name}</h3>
                    {g.points.map((p) => {
                      const idx = points.indexOf(p),
                        done = study.checked.includes(idx);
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
                            <button
                              className="source"
                              onClick={() =>
                                showSource(study.sections[p.source])
                              }
                            >
                              <BookOpen />
                              {study.sections[p.source].loc}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </section>
                ))}
              </div>
            ) : (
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
                    {(q.options.length ? q.options : ["查看参考答案"]).map(
                      (opt, i) => (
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
                            const a = study.answers.slice();
                            a[question] = i;
                            update({ ...study, answers: a });
                          }}
                        >
                          {q.options.length > 0 && <b>{"ABCD"[i]}</b>}
                          {opt}
                        </button>
                      ),
                    )}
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
                    <p>
                      {quiz.some((t) => t.options.length)
                        ? "答对 " +
                          quiz.filter(
                            (t, i) =>
                              t.options.length && study.answers[i] === t.answer,
                          ).length +
                          " / " +
                          quiz.filter((t) => t.options.length).length +
                          " 题"
                        : "已完成自评"}
                    </p>
                    <button className="minor" onClick={() => setQuestion(0)}>
                      回顾答题
                    </button>
                    <button
                      className="primary"
                      onClick={() => {
                        update({ ...study, answers: [] });
                        setQuestion(0);
                      }}
                    >
                      <RotateCcw />
                      重新自测
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </main>
      )}
      {modal && (
        <Modal title={modal} close={() => setModal("")}>
          {modal === "复习记录" ? (
            history.length ? (
              history.map((h) => (
                <div className="row record" key={h.id}>
                  <button
                    onClick={() => {
                      current.current?.abort();
                      setBusy("");
                      setNotice("");
                      open(h);
                    }}
                  >
                    <strong>{h.title}</strong>
                    <small>
                      {h.method} · 已掌握 {h.checked.length} /{" "}
                      {h.groups.flatMap((g) => g.points).length}
                    </small>
                  </button>
                  <button
                    className="icon"
                    aria-label={"删除" + h.title}
                    onClick={() => save(history.filter((x) => x.id !== h.id))}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))
            ) : (
              <p>
                还没有复习记录。导入讲义或打开示例后，最近的 8
                份记录会保存在此浏览器中。
              </p>
            )
          ) : modal === "讲义原文" ? (
            <>
              <h3>{source?.loc}</h3>
              <p className="original">{source?.text}</p>
            </>
          ) : (
            <>
              <h3>导入讲义</h3>
              <p>
                选择一份带文字的 PDF、PPT、PPTX、DOCX、Markdown 或 TXT
                文件，也可以粘贴允许跨域读取的 HTTPS
                直链。扫描件请先做文字识别。
              </p>
              <h3>对照原文复习</h3>
              <p>
                点击导图中的知识点查看解释，在列表中勾选已掌握的内容。点击出处即可查看原文。PDF
                按页、演示文稿按幻灯片、Word 按段落、文本按行定位。
              </p>
              <h3>自测与隐私</h3>
              <p>
                选择答案后即可查看解析。开启 AI 会将讲义文字交给 DeepSeek
                处理，较长的材料会抽取部分片段。请勿上传敏感信息。关闭后使用本地规则提取，效果取决于原文结构。
              </p>
              <p>
                记录只保存在当前浏览器中，可在复习记录中删除。AI
                可能出错，请对照原文核实。
              </p>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
