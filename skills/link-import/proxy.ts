import { filePolicy } from "../../core/files.ts";
// Only proxy well-known public file hosts. Other origins require browser CORS.
const hosts = [
  "arxiv.org",
  "www.w3.org",
  "raw.githubusercontent.com",
  "github.com",
  "objects.githubusercontent.com",
  "raw.github.com",
  "cdn.jsdelivr.net",
  "ocw.mit.edu",
  "web.stanford.edu",
  "www.cs.cmu.edu",
  "people.csail.mit.edu",
];
export async function proxy(req: Request) {
  try {
    if (
      req.headers.get("content-type") !== "application/json" ||
      Number(req.headers.get("content-length")) > 4096
    )
      throw Error();
    let u = new URL(((await req.json()) as { link: string }).link);
    for (let i = 0; i < 4; i++) {
      if (
        u.protocol !== "https:" ||
        u.username ||
        u.password ||
        u.port ||
        !hosts.includes(u.hostname)
      )
        throw Error();
      const r = await fetch(u, {
        redirect: "manual",
        signal: AbortSignal.timeout(12000),
      });
      if (r.status >= 300 && r.status < 400 && r.headers.has("location")) {
        u = new URL(r.headers.get("location")!, u);
        continue;
      }
      const type = r.headers.get("content-type") || "application/octet-stream";
      if (
        !r.ok ||
        !r.body ||
        type.includes("html") ||
        Number(r.headers.get("content-length")) > filePolicy.maxSize
      )
        throw Error();
      let size = 0;
      const limited = r.body.pipeThrough(
        new TransformStream<Uint8Array, Uint8Array>({
          transform(chunk, out) {
            if ((size += chunk.byteLength) > filePolicy.maxSize) out.error();
            else out.enqueue(chunk);
          },
        }),
      );
      return new Response(limited, {
        headers: {
          "Content-Type": type,
          "Content-Disposition": "attachment",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
        },
      });
    }
  } catch {}
  return new Response(null, { status: 400 });
}
