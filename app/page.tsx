"use client";
import Image from "next/image";
import { useRef, useState } from "react";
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
    update(s);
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
      {study ? (
        <ReviewPanel
          key={study.id}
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
            <HistoryList history={history} open={open} remove={remove} />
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
