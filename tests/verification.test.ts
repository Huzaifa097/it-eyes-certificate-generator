import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { authorized, lookup, openRecords, publicOrigin, readJson, RecordConflict, register, validateRecords } from "../lib/verification.ts";

function record() {
  return { id: `ITE-${randomUUID().toUpperCase()}`, token: randomBytes(32).toString("hex") };
}

test("issuer authorization requires a configured strong key and a matching bearer token", () => {
  const key = randomBytes(32).toString("hex");
  assert.equal(authorized(key, "Bearer " + key), true);
  assert.equal(authorized(undefined, "Bearer " + key), false);
  assert.equal(authorized("short", "Bearer short"), false);
  assert.equal(authorized(key, null), false);
  assert.equal(authorized(key, "Bearer " + key.slice(1)), false);
});

test("accepts canonical HTTPS and loopback HTTP origins only", () => {
  assert.equal(publicOrigin("https://certs.example.test/"), "https://certs.example.test");
  assert.equal(publicOrigin("http://localhost:3000"), "http://localhost:3000");
  for (const invalid of ["http://example.test", "https://example.test/app", "https://me@example.test", "garbage"]) {
    assert.equal(publicOrigin(invalid), null);
  }
});

test("registers idempotently and persists only a hash and ID across database reopen", () => {
  const directory = mkdtempSync(join(tmpdir(), "it-eyes-"));
  const path = join(directory, "data.sqlite");
  const certificate = record();
  try {
    const first = openRecords(path);
    try {
      const db = first;
      register(db, [certificate]);
      register(db, [certificate]);
      const row = db.prepare("SELECT * FROM certificates").get();
      assert.deepEqual(Object.keys(row ?? {}), ["id", "token_hash"]);
      assert.notEqual(row?.token_hash, certificate.token);
    } finally {
      first.close();
    }
    const db = openRecords(path);
    try {
      assert.equal(lookup(db, certificate.token), certificate.id);
      assert.equal(lookup(db, certificate.id), null);
      assert.equal(lookup(db, record().token), null);
    } finally {
      db.close();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("conflicting records roll back the complete batch", () => {
  const db = openRecords(":memory:");
  const first = record();
  const second = record();
  try {
    register(db, [first]);
    assert.throws(() => register(db, [second, { ...first, token: record().token }]), RecordConflict);
    assert.equal(lookup(db, second.token), null);
    assert.equal(lookup(db, first.token), first.id);
  } finally {
    db.close();
  }
});

test("rejects unexpected fields, duplicates, and incorrect token shapes", () => {
  const first = record();
  assert.deepEqual(validateRecords([first]), [first]);
  for (const batch of [[first, first], [{ ...first, name: "Student" }], [{ ...first, token: "short" }], []]) {
    assert.equal(validateRecords(batch), null);
  }
});

test("bounds streamed JSON requests and rejects malformed payloads", async () => {
  const req = (body: string, type = "application/json") =>
    new Request("https://example.test", { method: "POST", body, headers: { "Content-Type": type } });
  assert.deepEqual(await readJson(req('{"token":"abc"}'), 30), { token: "abc" });
  assert.equal(await readJson(req('{"token":"abc"}'), 2), null);
  assert.equal(await readJson(req("{broken}"), 30), null);
  assert.equal(await readJson(req("{}", "text/plain"), 30), null);
});
