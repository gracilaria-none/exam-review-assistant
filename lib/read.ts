import { unzipSync } from "fflate";
export type Section = { loc: string; text: string };
export const allowed = ".pdf,.ppt,.pptx,.docx,.md,.markdown,.txt";
export const maxSize = 20 * 1024 * 1024;
const decode = (data: Uint8Array, format = "utf-8") =>
  new TextDecoder(format).decode(data);
const extOf = (name: string) => name.split(".").pop()?.toLowerCase() || "";
const byTag = (el: Element | Document, tag: string) =>
  Array.from(el.getElementsByTagNameNS("*", tag));
function xml(data: Uint8Array) {
  const doc = new DOMParser().parseFromString(decode(data), "application/xml");
  if (doc.querySelector("parsererror"))
    throw Error("无法读取文档，请重新导出后再试。");
  return doc;
}
function office(data: Uint8Array, word: boolean): Section[] {
  let total = 0;
  const files = unzipSync(data, {
    filter: (f) => {
      if (
        !/^(word\/document|ppt\/(slides\/slide\d+|presentation))\.xml$|^ppt\/_rels\/presentation\.xml\.rels$/.test(
          f.name,
        )
      )
        return false;
      if ((total += f.originalSize) > 32 * 1024 * 1024)
        throw Error("解压后文档过大，请分段导入。");
      return true;
    },
  });
  const paragraphs = (file: string) =>
    byTag(xml(files[file]), "p").map((p) =>
      byTag(p, "t")
        .map((t) => t.textContent)
        .join(""),
    );
  if (word && files["word/document.xml"])
    return paragraphs("word/document.xml").map((text, i) => ({
      text,
      loc: "第 " + (i + 1) + " 段",
    }));
  let slides = Object.keys(files)
    .filter((x) => x.startsWith("ppt/slides/"))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const rels = files["ppt/_rels/presentation.xml.rels"];
  if (rels && files["ppt/presentation.xml"]) {
    const refs = new Map(
      byTag(xml(rels), "Relationship").map((x) => [
        x.getAttribute("Id"),
        "ppt/" + x.getAttribute("Target")?.replace(/^\/ppt\//, ""),
      ]),
    );
    const order = byTag(xml(files["ppt/presentation.xml"]), "sldId")
      .map((x) => refs.get(x.getAttribute("r:id")))
      .filter((s): s is string => !!s && !!files[s]);
    if (order.length) slides = order;
  }
  return slides.map((slide, i) => ({
    loc: "幻灯片 " + (i + 1),
    text: paragraphs(slide).join("\n"),
  }));
}

// PPT 97–2003 stores text atoms in the slide list or in per-slide drawing records.
async function legacy(data: Uint8Array): Promise<Section[]> {
  const cfb = await import("cfb");
  const content = cfb.find(
    cfb.read(data, { type: "array" }),
    "PowerPoint Document",
  )?.content;
  if (!content) throw Error("旧版演示文稿无法读取，请另存为 PPTX 后重试。");
  const raw = new Uint8Array(content),
    view = new DataView(raw.buffer);
  const lists: string[][][] = [],
    drawings: string[][] = [];
  let records = 0;
  function scan(
    start: number,
    end: number,
    depth: number,
    lines?: string[],
    list?: string[][],
  ) {
    if (depth > 28) return;
    for (let at = start; at + 8 <= end; ) {
      if (++records > 300000) throw Error("演示文稿过于复杂，请转成 PPTX。");
      const header = view.getUint16(at, true),
        type = view.getUint16(at + 2, true);
      const p = at + 8,
        next = p + view.getUint32(at + 4, true);
      if (next > end) break;
      if (type === 4080 && header >> 4 === 0) {
        const items: string[][] = [];
        lists.push(items);
        scan(p, next, depth + 1, undefined, items);
      } else if (type === 1011 && list) {
        lines = [];
        list.push(lines);
      } else if (type === 1006) {
        const items: string[] = [];
        drawings.push(items);
        scan(p, next, depth + 1, items);
      } else if (lines && (type === 4000 || type === 4008)) {
        const s = decode(
          raw.subarray(p, next),
          type === 4000 ? "utf-16le" : "windows-1252",
        )
          .replace(/\r/g, "\n")
          .trim();
        if (s) lines.push(s);
      } else if ((header & 15) === 15 || type === 0xf00d)
        scan(p, next, depth + 1, lines, list);
      at = next;
    }
  }
  scan(0, raw.length, 0);
  const last = lists.at(-1);
  return (last?.length ? last : drawings).map((lines, i) => ({
    loc: "幻灯片 " + (i + 1),
    text: (lines.length ? lines : drawings[i] || []).join("\n"),
  }));
}
async function pdf(
  data: Uint8Array,
  progress: (s: string) => void,
): Promise<Section[]> {
  const lib = await import("pdfjs-dist");
  lib.GlobalWorkerOptions.workerSrc = "/pdf/build/pdf.worker.min.mjs";
  const task = lib.getDocument({
    data,
    cMapUrl: location.origin + "/pdf/cmaps/",
    cMapPacked: true,
    isEvalSupported: false,
  });
  try {
    const doc = await task.promise;
    if (doc.numPages > 300) throw Error("PDF 超过 300 页，请按章节拆分。");
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      progress("正在读取第 " + i + " / " + doc.numPages + " 页");
      const page = await doc.getPage(i),
        content = await page.getTextContent();
      const text = content.items
        .map((t) => ("str" in t ? t.str + (t.hasEOL ? "\n" : "") : ""))
        .join("")
        .replace(/([\u4e00-\u9fff，、])\n(?=[\u4e00-\u9fff])/g, "");
      pages.push({ loc: "第 " + i + " 页", text });
      page.cleanup();
    }
    return pages;
  } finally {
    await task.destroy();
  }
}
export async function read(
  file: File,
  progress: (s: string) => void,
): Promise<Section[]> {
  const ext = extOf(file.name);
  if (!allowed.split(",").includes("." + ext)) throw Error("暂不支持此功能");
  if (file.size > maxSize) throw Error("文件超过 20 MB，请分段导入。");
  const data = new Uint8Array(await file.arrayBuffer());
  let sections: Section[];
  if (ext === "pdf") sections = await pdf(data, progress);
  else if (ext === "ppt" && data[0] === 0xd0) sections = await legacy(data);
  else if (["ppt", "pptx", "docx"].includes(ext))
    sections = office(data, ext === "docx");
  else {
    let s = decode(data);
    if (data[0] === 255 && data[1] === 254) s = decode(data, "utf-16le");
    else if (s.includes("�")) s = decode(data, "gb18030");
    if (s.includes("\0")) throw Error("暂不支持此功能");
    sections = s
      .split(/\r\n?|\n/)
      .map((text, i) => ({ text, loc: "第 " + (i + 1) + " 行" }));
  }
  sections = sections
    .map((p) => ({ ...p, text: p.text.trim() }))
    .filter((p) => p.text);
  if (!sections.length)
    throw Error("未找到可读文字，请先将扫描件或图片转为文字。");
  if (
    sections.length > 5000 ||
    sections.reduce((n, p) => n + p.text.length, 0) > 350000
  )
    throw Error("讲义篇幅过长，请按章节拆分后再导入。");
  return sections;
}
export async function download(link: string) {
  const u = new URL(link);
  if (u.protocol !== "https:" || u.username || u.password)
    throw Error("请输入公开的 HTTPS 文件直链。");
  let res: Response;
  try {
    res = await fetch(link, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(18000),
    });
    if (!res.ok) throw Error();
  } catch {
    res = await fetch("/api/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ link }),
    });
  }
  if (!res.ok || !res.body)
    throw Error("无法获取文件，请检查链接权限，或下载后从本地上传。");
  const reader = res.body.getReader(),
    chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if ((size += value.length) > maxSize) {
      await reader.cancel();
      throw Error("文件超过 20 MB。");
    }
    chunks.push(new Uint8Array(value));
  }
  const type = res.headers.get("content-type") || "";
  if (type.includes("html")) throw Error("链接指向网页，请使用文件下载直链。");
  let name = decodeURIComponent(u.pathname.split("/").pop() || "讲义");
  if (!allowed.split(",").includes("." + extOf(name)) && type.includes("pdf"))
    name += ".pdf";
  return new File(chunks, name, { type });
}
