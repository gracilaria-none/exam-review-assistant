import type { Input, Output, Drawing } from "./types.ts";
import { config } from "./config.ts";
const escapeXML = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function wrap(text: string, n: number) {
  const letters = Array.from(text.replace(/\s+/g, " "));
  const lines = [];
  for (let i = 0; i < letters.length; i += n)
    lines.push(letters.slice(i, i + n).join(""));
  return lines.length ? lines : [""];
}
export function draw(
  { title, model, mastery }: Input,
  start = 0,
  end = model.count,
): Drawing {
  const { width } = config;
  const lines = wrap(title, 38);
  const top = 48 + lines.length * 34;
  const parts: string[] = [];
  const label = (
    x: number,
    y: number,
    t: string,
    color: string,
    size = 18,
    bold = false,
  ) =>
    parts.push(
      `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${bold ? 700 : 400}">${escapeXML(t)}</text>`,
    );
  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    edge = fill,
  ) =>
    parts.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${edge}"/>`,
    );
  const link = (x: number, y: number, x2: number, y2: number) =>
    parts.push(
      `<path d="M${x} ${y} H${(x + x2) / 2} V${y2} H${x2}" stroke="#b7b9e9" stroke-width="2" fill="none"/>`,
    );
  rect(30, 24, width - 60, top + 30, "#554bcd");
  lines.forEach((line, i) => label(56, 65 + 34 * i, line, "white", 25, true));
  label(
    56,
    top + 24,
    `整体掌握度 ${mastery.overall}%     测试覆盖率 ${mastery.coverage}%     已测 ${mastery.tested} / ${model.count} 个知识点`,
    "#f4f2ff",
    17,
  );
  let y = top + 84;
  for (const branch of model.branches) {
    const items = branch.points.filter(
      (p) => p.index >= start && p.index < end,
    );
    if (!items.length) continue;
    const heading = wrap(branch.name, 13);
    const base = y;
    const rows = items.map((p) => {
      const text = wrap(p.name, 29);
      const height = Math.max(54, 20 + text.length * 24);
      return { p, text, height };
    });
    const h = rows.reduce((sum, r) => sum + r.height + 10, 0) - 10;
    const block = Math.max(h, heading.length * 24 + 24);
    const mid = base + block / 2;
    const hh = heading.length * 24 + 24;
    link(46, top + 54, 46, mid);
    link(46, mid, 80, mid);
    rect(80, mid - hh / 2, 284, hh, "#edecff");
    heading.forEach((line, i) =>
      label(96, mid - hh / 2 + 30 + i * 24, line, "#5047bf", 18, true),
    );
    let pos = base + (block - h) / 2;
    for (const { p, text, height } of rows) {
      const score = mastery.points[p.index];
      const center = pos + height / 2;
      link(364, mid, 412, center);
      rect(412, pos, 678, height, "#fbfbff", "#dadbee");
      text.forEach((line, i) =>
        label(
          430,
          center - (text.length - 1) * 12 + 6 + i * 24,
          line,
          "#202443",
          17,
        ),
      );
      label(
        954,
        center + 6,
        (score.score === null ? "" : score.score + "% ") + score.label,
        score.color,
        16,
        true,
      );
      pos += height + 10;
    }
    y += block + 24;
  }
  label(
    45,
    y + 8,
    `知识点 ${start + 1}–${end} / ${model.count}  ·  考前复习助手`,
    "#636582",
    15,
  );
  const height = y + 36;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Arial, Noto Sans CJK SC, Microsoft YaHei, sans-serif"><rect width="100%" height="100%" fill="white"/>${parts.join("")}</svg>`;
  return { svg, width, height };
}
const svgBlob = (svg: string) =>
  new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
async function renderPNG({ svg, width, height }: Drawing): Promise<Blob> {
  const url = URL.createObjectURL(svgBlob(svg));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    const scale = Math.min(
      2,
      config.maxSide / Math.max(width, height),
      Math.sqrt(config.maxPixels / (width * height)),
    );
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("无法生成图片");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(Error("导图太大，请下载 SVG"))),
        "image/png",
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
export async function execute(input: Input, rules: typeof config): Output {
  const { format, title, model, raster = renderPNG } = input;
  if (!model.count) throw Error("导图中没有知识点");
  const filename =
    (title.replace(/[\\/:*?"<>|]/g, "_").slice(0, 60) || "思维导图") +
    "-导图." +
    format;
  if (format === "svg") return { filename, blob: svgBlob(draw(input).svg) };
  if (format === "png") return { filename, blob: await raster(draw(input)) };
  const { PDFDocument, PageSizes } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  // Balance page lengths without cutting a node in half. Long labels wrap
  // before pagination, so equal point counts may require different heights.
  for (let start = 0; start < model.count; ) {
    const remaining = draw(input, start);
    const pageCount = Math.ceil(remaining.height / rules.maxPageHeight);
    let end = start + Math.ceil((model.count - start) / pageCount);
    let drawing = pageCount === 1 ? remaining : draw(input, start, end);
    while (drawing.height > rules.maxPageHeight && end > start + 1) {
      drawing = draw(input, start, --end);
    }
    const [short, long] = PageSizes.A4;
    const page = pdf.addPage(
      drawing.height < drawing.width * 0.8 ? [long, short] : [short, long],
    );
    const png = await raster(drawing);
    start = end;
    const img = await pdf.embedPng(await png.arrayBuffer());
    const { width, height } = img.scaleToFit(
      page.getWidth() - 36,
      page.getHeight() - 36,
    );
    page.drawImage(img, {
      x: (page.getWidth() - width) / 2,
      y: page.getHeight() - 18 - height,
      width,
      height,
    });
  }
  return {
    filename,
    blob: new Blob([new Uint8Array(await pdf.save())], {
      type: "application/pdf",
    }),
  };
}
