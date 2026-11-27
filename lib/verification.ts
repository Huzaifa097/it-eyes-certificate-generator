import { createHash, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { MAX_RECIPIENTS } from "./certificates.ts";

const tokenPattern = /^[0-9a-f]{64}$/;
const idPattern = /^ITE-[0-9A-F]{8}(?:-[0-9A-F]{4}){3}-[0-9A-F]{12}$/;
export type RecordInput = { id: string; token: string };
const digest = (value: string) => createHash("sha256").update(value).digest("hex");

export function authorized(secret: string | undefined, header: string | null) {
  return Boolean(secret && tokenPattern.test(secret) && header?.startsWith("Bearer ") &&
    timingSafeEqual(Buffer.from(digest(secret), "hex"), Buffer.from(digest(header.slice(7)), "hex")));
}

export function publicOrigin(input = process.env.CERTIFICATE_PUBLIC_ORIGIN) {
  if (!input) return null;
  try {
    const url = new URL(input);
    const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return (url.protocol === "https:" || (isLoopback && url.protocol === "http:")) &&
      (input === url.origin || input === url.origin + "/") ? url.origin : null;
  } catch {
    return null;
  }
}

export function validateRecords(value: unknown): RecordInput[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_RECIPIENTS) return null;
  const ids = new Set<string>();
  const tokens = new Set<string>();
  const records = [];
  for (const entry of value) {
    if (!entry || typeof entry.id !== "string" || !idPattern.test(entry.id) ||
      typeof entry.token !== "string" || !tokenPattern.test(entry.token) ||
      Object.keys(entry).length !== 2 || ids.has(entry.id) || tokens.has(entry.token)) return null;
    ids.add(entry.id);
    tokens.add(entry.token);
    records.push({ id: entry.id, token: entry.token });
  }
  return records;
}

export class RecordConflict extends Error {}

export function openRecords(path: string) {
  const absolutePath = path === ":memory:" ? path : resolve(path);
  if (path !== ":memory:") mkdirSync(dirname(absolutePath), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(absolutePath);
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS certificates (
        id TEXT PRIMARY KEY,
        token_hash TEXT NOT NULL UNIQUE
      ) STRICT;
    `);
  } catch (error) {
    db.close();
    throw error;
  }
  return db;
}

let connection: DatabaseSync | undefined;

export function recordsDatabase() {
  return connection ??= openRecords(process.env.CERTIFICATE_DB_PATH || "./data/certificates.sqlite");
}

export function register(db: DatabaseSync, records: RecordInput[]) {
  const insert = db.prepare("INSERT OR IGNORE INTO certificates (id, token_hash) VALUES (?, ?)");
  const find = db.prepare("SELECT 1 FROM certificates WHERE id = ? AND token_hash = ?");
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const record of records) {
      const hash = digest(record.token);
      if (!insert.run(record.id, hash).changes && !find.get(record.id, hash)) throw new RecordConflict();
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function lookup(db: DatabaseSync, token: string) {
  if (!tokenPattern.test(token)) return null;
  const result = db.prepare("SELECT id FROM certificates WHERE token_hash = ?").get(digest(token));
  return typeof result?.id === "string" ? result.id : null;
}

export const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function readJson(request: Request, limit: number): Promise<unknown> {
  if (!request.body || request.headers.get("content-type")?.split(";")[0] !== "application/json") return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let value = "";
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      length += part.value.byteLength;
      if (length > limit) {
        await reader.cancel();
        return null;
      }
      value += decoder.decode(part.value, { stream: true });
    }
    return JSON.parse(value + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
