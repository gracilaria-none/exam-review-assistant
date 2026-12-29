import { History, CircleHelp } from "lucide-react";
export function Header({
  reset,
  setModal,
}: {
  reset: () => void;
  setModal: (name: string) => void;
}) {
  return (
    <header>
      <div className="nav row">
        <button className="brand" onClick={reset}>
          考前复习助手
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
  );
}
