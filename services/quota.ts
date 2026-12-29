export async function quota(req: Request, db: D1Database | undefined) {
  if (!db) return false;
  const day = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("cf-connecting-ip") || "local";
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(day + ip),
  );
  const bucket =
    day + "-" + Array.from(new Uint8Array(hash).slice(0, 10)).join(".");
  const count = async (key: string, limit: number) =>
    db
      .prepare(
        "INSERT INTO usage(bucket,calls) VALUES (?,1) ON CONFLICT(bucket) DO UPDATE SET calls=calls+1 WHERE calls<? RETURNING calls",
      )
      .bind(key, limit)
      .first();
  await db.prepare("DELETE FROM usage WHERE bucket < ?").bind(day).run();
  return !!(await count(bucket, 10)) && !!(await count(day, 80));
}
