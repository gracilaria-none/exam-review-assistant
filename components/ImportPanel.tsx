import { useState } from "react";
import {
  FileUp,
  Link2,
  Sparkles,
  LoaderCircle,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { FilePicker } from "../skills/file-import/FilePicker";
import { LinkForm } from "../skills/link-import/LinkForm";
export function ImportPanel({
  ai,
  setAI,
  load,
  cancel,
  busy,
  error,
  clearError,
}: {
  ai: boolean;
  setAI: (v: boolean) => void;
  load: (source: { file: File } | { link: string }) => void;
  cancel: () => void;
  busy: string;
  error: string;
  clearError: () => void;
}) {
  const [linkMode, setLinkMode] = useState(false);
  const [link, setLink] = useState("");
  return (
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
                clearError();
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
      {busy ? (
        <div className="drop" role="status">
          <LoaderCircle className="spin" />
          <h3>{busy}</h3>
          <button className="minor" onClick={cancel}>
            取消
          </button>
        </div>
      ) : linkMode ? (
        <LinkForm link={link} setLink={setLink} load={() => load({ link })} />
      ) : (
        <FilePicker load={(file) => load({ file })} />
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
  );
}
