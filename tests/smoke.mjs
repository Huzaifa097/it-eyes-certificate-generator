import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout } from "node:timers/promises";

const directory = await mkdtemp(join(tmpdir(), "it-eyes-smoke-"));
const key = randomBytes(32).toString("hex");
const portProbe = createServer().listen(0, "127.0.0.1");
await once(portProbe, "listening");
const { port } = portProbe.address();
await new Promise((resolve) => portProbe.close(resolve));
const origin = `http://127.0.0.1:${port}`;
const id = `ITE-${randomUUID().toUpperCase()}`;
const token = randomBytes(32).toString("hex");

async function start(expectHome = true) {
  const processHandle = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
    env: { ...process.env, ISSUER_KEY: key, CERTIFICATE_PUBLIC_ORIGIN: origin, CERTIFICATE_DB_PATH: join(directory, "db.sqlite") },
    stdio: ["ignore", "ignore", "inherit"],
  });
  try {
    for (let attempt = 0; attempt < 50; attempt++) {
      if (processHandle.exitCode !== null) break;
      const response = await fetch(origin).catch(() => null);
      if (response?.ok) {
        if (expectHome) assert.match(await response.text(), /Make achievement/);
        return processHandle;
      }
      await setTimeout(200);
    }
    throw new Error("Production server did not start.");
  } catch (error) {
    await stop(processHandle);
    throw error;
  }
}

async function stop(processHandle) {
  if (!processHandle || processHandle.exitCode !== null || processHandle.signalCode !== null) return;
  const closed = once(processHandle, "exit");
  processHandle.kill();
  await closed;
}

function post(path, body, headers = {}) {
  return fetch(origin + path, {
    method: "POST", headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

let server;
try {
  server = await start();
  for (const path of ["/studio?demo=1", "/verify", "/examples/recipients.csv"]) {
    assert.equal((await fetch(origin + path)).status, 200);
  }
  const english = await (await fetch(origin)).text();
  assert.match(english, /<html lang="en" dir="ltr"/);
  for (const template of ["scholar", "horizon"]) assert.ok(english.includes(`href="/studio?template=${template}"`));
  const urduHeaders = { Cookie: "locale=ur" };
  const urdu = await (await fetch(origin, { headers: urduHeaders })).text();
  assert.match(urdu, /<html lang="ur" dir="rtl"/);
  assert.match(urdu, /اپنا ڈیزائن منتخب کریں/);
  for (const template of ["scholar", "horizon"]) {
    const studio = await (await fetch(`${origin}/studio?template=${template}&demo=1`, { headers: urduHeaders })).text();
    assert.match(studio, /<html lang="ur" dir="rtl"/);
    assert.match(studio, /عائشہ خان/);
  }
  const verification = await (await fetch(origin + "/verify", { headers: urduHeaders })).text();
  assert.match(verification, /تصدیقی لنک یا ٹوکن/);
  assert.equal((await post("/api/certificates", [{ id, token }], { Origin: origin })).status, 403);
  const headers = { Origin: origin, Authorization: "Bearer " + key };
  assert.equal((await post("/api/certificates", [{ id, token }], { ...headers, Origin: "https://untrusted.example" })).status, 403);
  assert.equal((await post("/api/certificates", [{ id, token, name: "student" }], headers)).status, 400);
  assert.equal((await post("/api/verify", { token })).status, 404);
  assert.equal((await post("/api/certificates", [{ id, token }], headers)).status, 200);
  assert.equal((await post("/api/certificates", [{ id, token }], headers)).status, 200);
  assert.equal((await post("/api/verify", { token: id })).status, 400);
  await stop(server);
  server = await start(false);
  const verified = await post("/api/verify", { token });
  assert.equal(verified.status, 200);
  assert.equal(verified.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(await verified.json(), { id });
  console.log("Production smoke passed: localized routes and templates, authorization, idempotency, verification privacy, restart persistence.");
} finally {
  await stop(server);
  await rm(directory, { recursive: true, force: true });
}
