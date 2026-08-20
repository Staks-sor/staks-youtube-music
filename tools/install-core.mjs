import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as asar from "@electron/asar";

export const MOD_ID = "staks-youtube-music";
export const PATCH_MARKER = "HH_YTMUSIC_BRIDGE_AUTOSTART_v060";
export const BRIDGE_ORIGIN = "http://127.0.0.1:18741";

const sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const excludedNames = new Set([
  ".git",
  ".ytmusic-bridge-venv",
  "bridge-data",
  "node_modules",
  "release",
  "__pycache__",
  ".DS_Store",
  "install-state.json",
]);

export function sha256(file) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(file));
  return hash.digest("hex");
}

function steamRoots() {
  const roots = [];
  const steamHome = process.platform === "win32"
    ? path.join(process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Steam")
    : path.join(os.homedir(), "Library", "Application Support", "Steam");
  roots.push(steamHome);
  const vdf = path.join(steamHome, "steamapps", "libraryfolders.vdf");
  try {
    const text = fs.readFileSync(vdf, "utf8");
    for (const match of text.matchAll(/"path"\s+"([^"]+)"/g)) {
      roots.push(match[1].replace(/\\\\/g, "\\"));
    }
  } catch {}
  return roots;
}

export function gameLayout(gameDir) {
  const root = path.resolve(gameDir);
  const macResources = path.join(root, "Hackhub.app", "Contents", "Resources");
  const windowsResources = path.join(root, "resources");
  if (fs.existsSync(path.join(macResources, "app.asar"))) {
    return { gameDir: root, resourcesDir: macResources, appAsar: path.join(macResources, "app.asar") };
  }
  if (fs.existsSync(path.join(windowsResources, "app.asar"))) {
    return { gameDir: root, resourcesDir: windowsResources, appAsar: path.join(windowsResources, "app.asar") };
  }
  return null;
}

export function findGame(explicit) {
  const candidates = [explicit, process.env.HACKHUB_DIR];
  let cursor = process.cwd();
  for (let i = 0; i < 6; i += 1) {
    candidates.push(cursor);
    cursor = path.dirname(cursor);
  }
  for (const root of steamRoots()) {
    candidates.push(path.join(root, "steamapps", "common", "Hackhub"));
  }
  const seen = new Set();
  for (const candidate of candidates.filter(Boolean)) {
    const normalized = path.resolve(candidate);
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    const layout = gameLayout(normalized);
    if (layout) return layout;
  }
  throw new Error("Hackhub not found. Run again with --game-dir \"FULL_PATH_TO_HACKHUB\".");
}

function replaceOnce(source, before, after, label) {
  const first = source.indexOf(before);
  if (first < 0 || source.indexOf(before, first + before.length) >= 0) {
    throw new Error(`Unsupported Hackhub build: could not uniquely patch ${label}.`);
  }
  return source.slice(0, first) + after + source.slice(first + before.length);
}

export function patchMainSource(input) {
  if (input.includes(PATCH_MARKER)) return { source: input, changed: false };
  if (input.includes("hhYtStartScript") && input.includes(BRIDGE_ORIGIN)) {
    return { source: input, changed: false };
  }

  let source = input;
  source = replaceOnce(
    source,
    "    ...eu(e.devServer)\n  ], r = {",
    `    ...eu(e.devServer),\n    "${BRIDGE_ORIGIN}"\n  ], r = {`,
    "main connect-src",
  );
  source = replaceOnce(
    source,
    '    "img-src": [..._r, "data:", "blob:", "https:"],',
    `    "img-src": [..._r, "data:", "blob:", "https:", "${BRIDGE_ORIGIN}"],`,
    "main img-src",
  );
  source = replaceOnce(
    source,
    '    "media-src": [..._r, "data:", "blob:"],',
    `    "media-src": [..._r, "data:", "blob:", "${BRIDGE_ORIGIN}"],`,
    "main media-src",
  );
  source = replaceOnce(
    source,
    '    "img-src": ["data:", "blob:", "https:"],',
    `    "img-src": ["data:", "blob:", "https:", "${BRIDGE_ORIGIN}"],`,
    "site img-src",
  );
  source = replaceOnce(
    source,
    '    "media-src": ["data:", "blob:", "https:"],',
    `    "media-src": ["data:", "blob:", "https:", "${BRIDGE_ORIGIN}"],`,
    "site media-src",
  );
  source = replaceOnce(
    source,
    '    "connect-src": Zo,',
    `    "connect-src": [...Zo, "${BRIDGE_ORIGIN}"],`,
    "site connect-src",
  );

  const readyMatches = [...source.matchAll(/([A-Za-z_$][\w$]*)\.whenReady\(\)\.then\(async \(\) => \{\n/g)];
  if (readyMatches.length !== 1) {
    throw new Error("Unsupported Hackhub build: app startup hook was not found uniquely.");
  }
  const hook = readyMatches[0][0];
  const injection = `${hook}  // ${PATCH_MARKER}\n  try {\n    const { spawn: hhYtSpawn } = await import("node:child_process");\n    const hhYtPath = (await import("node:path")).default;\n    const hhYtFs = await import("node:fs");\n    const hhYtGameDir = process.platform === "darwin"\n      ? hhYtPath.resolve(process.resourcesPath, "../../..")\n      : hhYtPath.resolve(process.resourcesPath, "..");\n    const hhYtModDir = hhYtPath.join(hhYtGameDir, "mods", "${MOD_ID}");\n    const hhYtScript = hhYtPath.join(hhYtModDir, process.platform === "win32" ? "start-bridge.bat" : "start-bridge.command");\n    if (hhYtFs.existsSync(hhYtScript)) {\n      const hhYtCommand = process.platform === "win32" ? (process.env.ComSpec || "cmd.exe") : "/bin/bash";\n      const hhYtArgs = process.platform === "win32"\n        ? ["/d", "/s", "/c", \`call "\${hhYtScript}"\`]\n        : [hhYtScript];\n      const hhYtBridge = hhYtSpawn(hhYtCommand, hhYtArgs, {\n        cwd: hhYtModDir,\n        env: { ...process.env, YTMUSIC_PARENT_PID: String(process.pid) },\n        stdio: "ignore",\n        windowsHide: true,\n      });\n      hhYtBridge.on("error", (error) => console.error("[Staks YouTube Music] Bridge start failed:", error));\n      hhYtBridge.unref();\n    }\n  } catch (error) {\n    console.error("[Staks YouTube Music] Bridge start failed:", error);\n  }\n`;
  source = source.replace(hook, injection);
  return { source, changed: true };
}

export async function copyMod(destination) {
  const dest = path.resolve(destination);
  if (path.resolve(sourceRoot) === dest) return;
  await fsp.mkdir(dest, { recursive: true });
  await fsp.cp(sourceRoot, dest, {
    recursive: true,
    force: true,
    filter: (entry) => {
      const name = path.basename(entry);
      return !name.startsWith("._") && !excludedNames.has(name);
    },
  });
}

export async function patchArchive(layout) {
  const backup = `${layout.appAsar}.${MOD_ID}.backup`;
  const currentMain = asar.extractFile(layout.appAsar, "dist-electron/main2.js").toString("utf8");
  const result = patchMainSource(currentMain);
  if (!result.changed) {
    return { backup, originalHash: fs.existsSync(backup) ? sha256(backup) : null, patchedHash: sha256(layout.appAsar), changed: false };
  }

  await fsp.copyFile(layout.appAsar, backup);
  const tempRoot = await fsp.mkdtemp(path.join(os.tmpdir(), "hackhub-ytmusic-"));
  const extracted = path.join(tempRoot, "app");
  const packed = path.join(tempRoot, "app.asar");
  try {
    asar.extractAll(layout.appAsar, extracted);
    const mainFile = path.join(extracted, "dist-electron", "main2.js");
    await fsp.writeFile(mainFile, result.source, "utf8");
    await asar.createPackageWithOptions(extracted, packed, { unpackDir: "node_modules/steamworks.js" });
    const verifyMain = asar.extractFile(packed, "dist-electron/main2.js").toString("utf8");
    if (!verifyMain.includes(PATCH_MARKER)) throw new Error("Patched archive verification failed.");
    const nativeCandidates = [
      "node_modules/steamworks.js/dist/osx/steamworksjs.darwin-arm64.node",
      "node_modules/steamworks.js/dist/win64/steamworksjs.win32-x64-msvc.node",
    ];
    const native = nativeCandidates.map((file) => {
      try { return asar.statFile(packed, file); } catch { return null; }
    }).find(Boolean);
    if (!native?.unpacked) throw new Error("Steamworks native files were packed by mistake.");
    await fsp.copyFile(packed, layout.appAsar);
  } catch (error) {
    await fsp.copyFile(backup, layout.appAsar);
    throw error;
  } finally {
    await fsp.rm(tempRoot, { recursive: true, force: true });
  }
  return { backup, originalHash: sha256(backup), patchedHash: sha256(layout.appAsar), changed: true };
}

export function parseGameDir(argv) {
  const index = argv.indexOf("--game-dir");
  return index >= 0 ? argv[index + 1] : undefined;
}
