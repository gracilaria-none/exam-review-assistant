import { cpSync } from "node:fs";
for (const name of ["cmaps", "build/pdf.worker.min.mjs"]) {
  cpSync("node_modules/pdfjs-dist/" + name, "public/pdf/" + name, {
    recursive: true,
  });
}
