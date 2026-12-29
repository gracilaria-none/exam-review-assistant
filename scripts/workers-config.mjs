import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

// Keep the preview's database and the account-specific production binding separate.
const dist = new URL("../dist/server/", import.meta.url);
const generated = JSON.parse(
  readFileSync(new URL("wrangler.json", dist), "utf8"),
);
const database = "exam-review-usage";
const dryRun = process.argv.includes("--dry-run");
const id = dryRun
  ? generated.d1_databases[0].database_id
  : JSON.parse(
      execFileSync(
        process.execPath,
        [
          "node_modules/wrangler/bin/wrangler.js",
          "d1",
          "info",
          database,
          "--json",
        ],
        { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
      ),
    ).uuid;

if (
  !/^[0-9a-f-]{36}$/i.test(id) ||
  (!dryRun && id === generated.d1_databases[0].database_id)
) {
  throw new Error("Could not resolve the production D1 identifier.");
}

const config = {
  name: "exam-review",
  main: generated.main,
  compatibility_date: generated.compatibility_date,
  compatibility_flags: generated.compatibility_flags,
  no_bundle: generated.no_bundle,
  rules: generated.rules,
  assets: generated.assets,
  workers_dev: true,
  preview_urls: false,
  d1_databases: [
    {
      binding: "DB",
      database_name: database,
      database_id: id,
      migrations_dir: "../../drizzle",
    },
  ],
};
const output = dryRun ? "wrangler.dry.json" : "wrangler.production.json";
writeFileSync(new URL(output, dist), JSON.stringify(config, null, 2) + "\n");
console.log("Generated dist/server/" + output);
