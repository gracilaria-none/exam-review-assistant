import "./globals.css";
export const metadata = {
  title: "知页 · 考前复习助手",
  description:
    "把 PDF、PPT、Word 和 Markdown 讲义整理成思维导图、知识点和自测题。",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
