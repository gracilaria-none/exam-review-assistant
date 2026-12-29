"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { useMemory } from "../skills/memory/useMemory";
import { snapshot } from "../skills/memory/index.ts";
import { Records } from "../skills/mistake-review/Records";
import { dispatch } from "../core/registry.ts";
import { Header } from "../components/Header";
import { Modal } from "../components/Modal";
import { Help } from "../components/Help";
import { Examples } from "../components/Examples";
import { ReviewPanel } from "../components/ReviewPanel";
import { ImportPanel } from "../components/ImportPanel";
import { HistoryList } from "../skills/history/HistoryList";
import { useHistory } from "../skills/history/useHistory";
import { SourceText } from "../skills/source-tracing/SourceLink";
import { prepareStudy } from "../core/workflow.ts";
import type { Study, Section } from "../core/types.ts";

export default function Home() {
  const [study, setStudy] = useState<Study | null>(null);
  const [modal, setModal] = useState("");
  const [source, setSource] = useState<Section>();
  const [ai, setAI] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const { history, save, remove } = useHistory(setNotice);
  const memory = useMemory();
  const current = useRef<AbortController | null>(null);

  function cancel() {
    current.current?.abort();
    current.current = null;
    setBusy("");
  }
  function reset() {
    cancel();
    setStudy(null);
    setModal("");
    setError("");
    setNotice("");
    window.scrollTo(0, 0);
  }
  function update(s: Study) {
    setStudy(s);
    save(s);
  }
  function open(s: Study, message = "") {
    reset();
    setNotice(message);
    if (s.roundId) {
      update(s);
      return;
    }
    const linked = dispatch("question-link", s);
    const restored = {
      ...s,
      ...linked,
      roundId: s.answers.length ? "legacy" : crypto.randomUUID(),
    };
    s.answers.forEach((chosen, index) => {
      if (
        Number.isInteger(chosen) &&
        s.quiz[index] &&
        chosen >= 0 &&
        chosen < Math.max(1, s.quiz[index].options.length)
      )
        memory.remember(snapshot({ study: restored, index, chosen, at: 0 }));
    });
    update(restored);
  }
  async function load(input: { file: File } | { link: string }) {
    if (current.current) return;
    const controller = new AbortController();
    current.current = controller;
    const { signal } = controller;
    setError("");
    try {
      const result = await prepareStudy(input, {
        ai,
        signal,
        progress: (s) => {
          if (!signal.aborted) setBusy(s);
        },
      });
      if (!signal.aborted) open(result.study, result.notice);
    } catch (e) {
      if (!signal.aborted)
        setError(
          e instanceof Error && /[\u4e00-\u9fa5]/.test(e.message)
            ? e.message
            : "读取失败，请检查文件、链接格式或文档密码。",
        );
    } finally {
      if (current.current === controller) {
        current.current = null;
        setBusy("");
      }
    }
  }
  function showSource(section: Section) {
    setSource(section);
    setModal("讲义原文");
  }
  return (
    <>
      <Header reset={reset} setModal={setModal} />
      {memory.warning && (
        <p className="notice" role="alert">
          {memory.warning}
        </p>
      )}
      {study ? (
        <ReviewPanel
          key={study.id}
          attempts={memory.attempts}
          remember={memory.remember}
          study={study}
          update={update}
          reset={reset}
          notice={notice}
          showSource={showSource}
        />
      ) : (
        <main>
          <div className="hero">
            <div className="intro">
              <h1>
                考前复习，<em>心里有底</em>
              </h1>
              <p>导入讲义，一键生成思维导图、知识点和自测题。</p>
            </div>
            <Image
              src="/study.svg"
              unoptimized
              loading="eager"
              width={470}
              height={200}
              alt=""
              className="cat"
            />
          </div>

          <ImportPanel
            ai={ai}
            setAI={setAI}
            load={load}
            cancel={cancel}
            busy={busy}
            error={error}
            clearError={() => setError("")}
          />
          <Examples history={history} open={open} busy={busy} />
        </main>
      )}
      {modal && (
        <Modal title={modal} close={() => setModal("")}>
          {modal === "复习记录" ? (
            <>
              <HistoryList
                history={history}
                open={open}
                remove={(id) => {
                  if (!window.confirm("删除这份讲义的复习记录和全部答题记忆？"))
                    return;
                  remove(id);
                  memory.forget(id);
                  if (study?.id === id) reset();
                }}
              />
              <details className="all-records">
                <summary>全部答题记忆（{memory.attempts.length}）</summary>
                <Records attempts={memory.attempts} />
                {Array.from(
                  new Map(memory.attempts.map((a) => [a.studyId, a.title])),
                )
                  .filter(([id]) => !history.some((h) => h.id === id))
                  .map(([id, title]) => (
                    <button
                      key={id}
                      className="source"
                      onClick={() => {
                        if (window.confirm("删除该讲义的全部答题记忆？"))
                          memory.forget(id);
                      }}
                    >
                      删除已归档记录 · {title}
                    </button>
                  ))}
              </details>
            </>
          ) : modal === "讲义原文" && source ? (
            <SourceText section={source} />
          ) : (
            <Help />
          )}
        </Modal>
      )}
    </>
  );
}
