import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import { strict as assert } from "node:assert";
const url = process.env.REVIEW_URL || "http://127.0.0.1:5173/";
const chrome =
  process.env.CHROME_PATH ||
  ["/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
const browser = await chromium.launch({ executablePath: chrome });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: "networkidle" });
  assert.equal(await page.title(), "考前复习助手");
  assert.equal(await page.locator("header img").count(), 0);
  assert.equal(
    await page.locator('link[rel~="icon"][href="/favicon.svg"]').count(),
    0,
  );
  const button = (name) => page.getByRole("button", { name, exact: true });
  const upload = async (file) => {
    await page.locator("input[type=file]").setInputFiles(file);
    await page.locator(".map,.error").first().waitFor();
  };
  await page.getByRole("switch").click();
  for (const ext of ["pdf", "pptx", "md"]) {
    await upload("samples/network." + ext);
    assert.equal(await page.locator(".error").count(), 0);
    await page.locator(".leaves button").first().click();
    await page.locator(".source").first().click();
    assert.match(await page.locator(".original").innerText(), /TCP/);
    await button("关闭").click();
    await button("标记掌握").first().click();
    await button("返回首页").click();
  }
  await upload({
    name: "assignment.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("课后作业：提交内容与评分标准"),
  });
  assert.equal(await page.locator(".error").innerText(), "暂不支持此功能");
  await button("链接导入").click();
  await page.route("https://example.org/demo.pdf", (route) =>
    route.fulfill({
      path: "samples/network.pdf",
      contentType: "application/pdf",
      headers: { "Access-Control-Allow-Origin": "*" },
    }),
  );
  await page.getByLabel("讲义链接").fill("https://example.org/demo.pdf");
  await button("导入讲义").click();
  await page.locator(".map").waitFor();
  await button("自测题").click();
  for (let i = 0; i < 8; i++) {
    await page.locator(".option").first().click();
    await page.locator(".feedback").waitFor();
    if (await button("查看结果").count()) {
      await button("查看结果").click();
      break;
    }
    await button("下一题").click();
  }
  await page.locator(".score").waitFor();
  await button("重新自测").click();
  assert.equal(await page.locator(".feedback").count(), 0);
  await page.reload({ waitUntil: "networkidle" });
  await button("复习记录").click();
  await page.locator(".record button").first().click();
  await page.locator(".map").waitFor();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 880 });
    const title = page.locator("header .brand");
    assert.equal(await title.innerText(), "考前复习助手");
    assert(await title.isVisible());
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  assert.deepEqual(errors, []);
  console.log(
    "Browser flow passed: sample files, rejection, link import, source, quiz, history and responsive layout.",
  );
} finally {
  await browser.close();
}
