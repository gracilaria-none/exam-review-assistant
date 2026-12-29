import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { skill } from "../index.ts";
import { data } from "./fixtures.ts";
test("SVG escapes untrusted text and includes all points, scores and colors", async () => {
  const { blob, filename } = await skill.run({ ...data, format: "svg" });
  const svg = await blob.text();
  assert.match(svg, /A &amp; B &lt;测试&gt;/);
  assert.match(svg, /节点10号/);
  assert.match(svg, /#275bc0/);
  assert.equal(svg.match(/80% 基本掌握/g).length, 24);
  assert(!filename.includes("<"));
});
test("PNG and paginated PDF use the injected renderer without a DOM", async () => {
  const pages = [];
  const raster = async ({ svg }) => {
    pages.push(svg);
    return new Blob(
      [
        Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
          "base64",
        ),
      ],
      { type: "image/png" },
    );
  };
  assert.equal(
    (await skill.run({ ...data, format: "png", raster })).blob.type,
    "image/png",
  );
  const output = await skill.run({ ...data, format: "pdf", raster });
  const pdf = await PDFDocument.load(await output.blob.arrayBuffer());
  assert.equal(pdf.getPageCount(), 2);
  assert(!pages[1].includes("节点12号"));
  assert(pages[2].includes("节点23号"));
});
