import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { config } from "./index.ts";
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

export function FilePicker({ load }: { load: (file: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  return (
    <>
      <input
        type="file"
        ref={input}
        hidden
        accept={config.allowed}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) load(f);
        }}
      />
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
    </>
  );
}
