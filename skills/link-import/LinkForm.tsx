import { Link2 } from "lucide-react";
export function LinkForm({
  load,
  link,
  setLink,
}: {
  load: () => void;
  link: string;
  setLink: (v: string) => void;
}) {
  return (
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
  );
}
