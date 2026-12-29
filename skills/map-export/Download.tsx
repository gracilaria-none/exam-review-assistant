import { useState } from "react";
import { Download } from "lucide-react";
import type { Input, Format } from "./types.ts";
import { skill } from "./index.ts";
export function DownloadMap(props: Pick<Input, "title" | "model" | "mastery">) {
  const [format, setFormat] = useState<Format>("png");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    setBusy(true);
    setError("");
    try {
      const { blob, filename } = await skill.run({ ...props, format });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch {
      setError("导出失败，请重试或选择 SVG。");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="download">
      <select
        aria-label="导图格式"
        value={format}
        onChange={(e) => setFormat(e.target.value as Format)}
        disabled={busy}
      >
        {["png", "svg", "pdf"].map((f) => (
          <option key={f} value={f}>
            {f.toUpperCase()}
          </option>
        ))}
      </select>
      <button onClick={save} disabled={busy}>
        <Download />
        {busy ? "导出中…" : "下载导图"}
      </button>
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
