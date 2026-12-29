import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
const executablePath =
  process.env.CHROME_PATH ||
  ["/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
const browser = await chromium.launch({ executablePath });
mkdirSync("qa", { recursive: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const tab = (name) =>
    page.locator(".lesson .tabs").getByRole("button", { name, exact: true });
  const marks = page.locator(".leaves .mark");
  const metrics = page.locator(".metric strong");
  const capture = async (name) =>
    page.screenshot({ path: "qa/" + name + ".png", fullPage: true });
  await page.goto(process.env.REVIEW_URL || "http://127.0.0.1:5173/", {
    waitUntil: "networkidle",
  });
  await page.getByRole("switch").click();
  const text =
    "# 计算机网络课程讲义\n## 网络原理\n" +
    Array.from(
      { length: 11 },
      (_, i) =>
        "网络协议" +
        (i + 1) +
        " 是一种用于传递第" +
        (i + 1) +
        "类数据的通信机制。",
    ).join("\n");
  await page.locator("input[type=file]").setInputFiles({
    name: "网络.md",
    mimeType: "text/markdown",
    buffer: Buffer.from(text),
  });
  await page.locator(".map").waitFor();
  assert.equal(await marks.count(), 11);
  assert.deepEqual(await metrics.allTextContents(), ["0%", "0%"]);
  await page.locator(".leaves button").first().click();
  await btn("标记掌握").first().click();
  assert.deepEqual(await metrics.allTextContents(), ["0%", "0%"]);
  await tab("自测题").click();
  for (let i = 0; i < 8; i++) {
    await page
      .locator(".option")
      .nth(i ? (i * 3 + 1) % 4 : 0)
      .click();
    await page.locator(".feedback").waitFor();
    await btn(i === 7 ? "查看结果" : "下一题").click();
  }
  assert.deepEqual(await metrics.allTextContents(), ["64%", "73%"]);
  await btn("练习未测知识点").click();
  for (let i = 0; i < 3; i++) {
    await page
      .locator(".option")
      .nth((i * 3 + 1) % 4)
      .click();
    await btn(i === 2 ? "查看结果" : "下一题").click();
  }
  assert.deepEqual(await metrics.allTextContents(), ["91%", "100%"]);
  await btn("重新自测").click();
  await page.locator(".option").nth(1).click();
  await tab("答题记录").click();
  await btn("全部记录 12").waitFor();
  await btn("错题回顾 1").click();
  assert.equal(await page.locator(".attempt").count(), 1);
  const error = page.locator(".attempt").first();
  assert.match(await error.innerText(), /我的答案/);
  assert.match(await error.innerText(), /正确答案/);
  await error.locator(".source").click();
  await page.locator(".point-stat").first().click();
  assert.equal(await page.locator(".attempt").count(), 2);
  await capture("records");
  await page.reload({ waitUntil: "networkidle" });
  await btn("复习记录").click();
  await page.locator(".record button").first().click();
  await marks.first().waitFor();
  assert.equal(await marks.first().innerText(), "56%");
  assert.deepEqual(await metrics.allTextContents(), ["96%", "100%"]);
  await capture("mobile-map");
  await page.setViewportSize({ width: 1250, height: 970 });
  await capture("desktop-map");
  for (const fmt of ["svg", "png", "pdf"]) {
    await page.getByLabel("导图格式").selectOption(fmt);
    const pending = page.waitForEvent("download", { timeout: 12000 });
    await btn("下载导图").click();
    const d = await pending;
    assert(d.suggestedFilename().endsWith("." + fmt));
    const file = "qa/download." + fmt;
    await d.saveAs(file);
    const bytes = readFileSync(file);
    if (fmt === "pdf")
      assert.equal((await PDFDocument.load(bytes)).getPageCount(), 1);
    if (fmt === "png") {
      assert.equal(bytes.readUInt32BE(16), 2240);
      assert(bytes.length > 10000);
    }
    if (fmt === "svg") {
      assert.match(bytes.toString(), /网络协议11/);
      assert.match(bytes.toString(), /56% 需要巩固/);
    }
  }
  await page.setViewportSize({ width: 320, height: 740 });
  for (const name of ["知识点列表", "答题记录", "思维导图", "自测题"]) {
    await tab(name).click();
    assert(
      await page.evaluate(
        () =>
          document.body.scrollWidth <= innerWidth &&
          document.querySelector(".lesson").scrollWidth <=
            document.querySelector(".lesson").clientWidth + 1,
      ),
      name,
    );
  }
  await btn("复习记录").click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator(".record .icon").first().click();
  await page.locator(".hero").waitFor();
  await page.reload({ waitUntil: "networkidle" });
  await btn("复习记录").click();
  assert.equal(await page.locator(".record").count(), 0);
  assert.match(
    await page.locator(".all-records summary").first().innerText(),
    /（0）/,
  );
  await btn("关闭").click();
  await page.getByRole("switch").click();
  const longer =
    text +
    "\n" +
    Array.from(
      { length: 13 },
      (_, i) => "长讲义协议" + (i + 1) + " 是用于传输不同数据报文的通信机制。",
    ).join("\n");
  await page.locator("input[type=file]").setInputFiles({
    name: "长讲义.md",
    mimeType: "text/markdown",
    buffer: Buffer.from(longer),
  });
  await page.locator(".map").waitFor();
  assert.equal(await marks.count(), 24);
  await page.getByLabel("导图格式").selectOption("pdf");
  const longDownload = page.waitForEvent("download");
  await btn("下载导图").click();
  await (await longDownload).saveAs("qa/long.pdf");
  assert.equal(
    (await PDFDocument.load(readFileSync("qa/long.pdf"))).getPageCount(),
    2,
  );
  // A pre-memory review retains a single answer sheet without timestamps.
  await page.evaluate(() => {
    const key = "zhiye.reviews.v1";
    const [old] = JSON.parse(localStorage.getItem(key));
    delete old.roundId;
    old.quiz.forEach((q) => delete q.pointIndex);
    old.answers = [old.quiz[0].answer];
    localStorage.setItem(key, JSON.stringify([old]));
  });
  for (let i = 0; i < 2; i++) {
    await page.reload({ waitUntil: "networkidle" });
    await btn("复习记录").click();
    await page.locator(".record button").first().click();
    await tab("答题记录").click();
    await btn("全部记录 1").waitFor();
    assert.match(
      await page.locator(".attempt").first().innerText(),
      /旧版记录/,
    );
    assert.match(
      await page.locator(".attempt .source").innerText(),
      /网络协议1/,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Browser verified scoring, coverage, extra practice, retest, review, IndexedDB restore/delete, downloads and responsive layout.",
  );
} finally {
  await browser.close();
}
