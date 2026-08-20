import assert from "node:assert/strict";
import fs from "node:fs";
import fsp from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import test from "node:test";

async function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

test("bridge permits the game origin and rejects arbitrary websites", async (t) => {
  const root = path.resolve(import.meta.dirname, "..");
  const venvPython = process.platform === "win32"
    ? path.join(root, ".ytmusic-bridge-venv", "Scripts", "python.exe")
    : path.join(root, ".ytmusic-bridge-venv", "bin", "python");
  const python = fs.existsSync(venvPython) ? venvPython : (process.platform === "win32" ? "python" : "python3");
  const dataDir = await fsp.mkdtemp(path.join(os.tmpdir(), "ytmusic-bridge-test-"));
  const port = await freePort();
  const child = spawn(python, [
    path.join(root, "companion", "bridge.py"),
    "--dir", dataDir,
    "--port", String(port),
    "--parent-pid", String(process.pid),
  ], { stdio: ["ignore", "pipe", "pipe"] });
  t.after(async () => {
    child.kill("SIGTERM");
    await fsp.rm(dataDir, { recursive: true, force: true });
  });

  const base = `http://127.0.0.1:${port}`;
  let health;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      health = await fetch(`${base}/health`);
      if (health.ok) break;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.equal(health?.status, 200);
  assert.equal((await health.json()).version, "0.6.0");

  const allowed = await fetch(`${base}/command`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "null", "User-Agent": "Hackhub Electron/36.0" },
    body: JSON.stringify({ type: "unknown", payload: {} }),
  });
  assert.equal(allowed.status, 202);
  assert.equal(allowed.headers.get("access-control-allow-origin"), "null");

  const rejected = await fetch(`${base}/command`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://example.invalid" },
    body: JSON.stringify({ type: "cache.clear", payload: {} }),
  });
  assert.equal(rejected.status, 403);

  const regularBrowser = await fetch(`${base}/command`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "null", "User-Agent": "Mozilla/5.0 Chrome/140.0" },
    body: JSON.stringify({ type: "cache.clear", payload: {} }),
  });
  assert.equal(regularBrowser.status, 403);

  const traversal = await fetch(`${base}/asset/%2e%2e%2fstate.json`, { headers: { "User-Agent": "Hackhub Electron/36.0" } });
  assert.equal(traversal.status, 404);
});
