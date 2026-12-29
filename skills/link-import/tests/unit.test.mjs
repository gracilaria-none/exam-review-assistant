import { test } from "node:test";
import assert from "node:assert/strict";
import { skill } from "../index.ts";
import { url } from "./fixtures.ts";
import { proxy } from "../proxy.ts";
test("link-import permits HTTPS, infers PDF names and refuses HTML", async () => {
  const fetch = async () =>
    new Response("bytes", { headers: { "Content-Type": "application/pdf" } });
  const output = await skill.run(url, {
    fetch,
  });
  assert.equal(output.name, "notes.pdf");
  await assert.rejects(
    skill.run("http://example.org/a.md", { fetch }),
    /HTTPS/,
  );
  await assert.rejects(
    skill.run("https://example.org/a.md", {
      fetch: async () =>
        new Response("<p/>", { headers: { "Content-Type": "text/html" } }),
    }),
    /网页/,
  );
  const rejected = await proxy(
    new Request("https://example.org/api/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ link: "https://example.org/readme.md" }),
    }),
  );
  assert.equal(rejected.status, 400);
});
