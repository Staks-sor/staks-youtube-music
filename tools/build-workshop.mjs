import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist");
const entries = [
  "manifest.json",
  "mod.js",
  "player.html",
  "musicplayericon.png",
  "cover.png",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "esbuild.config.mjs",
  "src",
  "companion",
  "tools/install-core.mjs",
  "tools/install.mjs",
  "tools/uninstall.mjs",
  "install-macos.command",
  "install-windows.bat",
  "uninstall-macos.command",
  "uninstall-windows.bat",
  "start-bridge.command",
  "start-bridge.bat",
  "README.md",
  "CHANGELOG.md",
  "LICENSE",
];
const forbiddenNames = new Set([
  ".git",
  ".env",
  ".ytmusic-bridge-venv",
  "bridge-data",
  "node_modules",
  "release",
  "install-state.json",
  "state.json",
  "bridge-config.json",
  "__pycache__",
]);

function publicFile(entry) {
  const name = path.basename(entry);
  return !name.startsWith("._") && !forbiddenNames.has(name) && !name.endsWith(".pyc") && name !== ".DS_Store";
}

async function listFiles(dir, base = dir) {
  const files = [];
  for (const item of await fsp.readdir(dir, { withFileTypes: true })) {
    const absolute = path.join(dir, item.name);
    if (item.isDirectory()) files.push(...await listFiles(absolute, base));
    else files.push(path.relative(base, absolute));
  }
  return files.sort();
}

async function removePlatformMetadata(dir) {
  for (const item of await fsp.readdir(dir, { withFileTypes: true })) {
    const absolute = path.join(dir, item.name);
    if (item.name.startsWith("._") || item.name === ".DS_Store") {
      await fsp.rm(absolute, { recursive: true, force: true });
    } else if (item.isDirectory()) {
      await removePlatformMetadata(absolute);
    }
  }
}

await fsp.rm(output, { recursive: true, force: true });
await fsp.mkdir(output, { recursive: true });
for (const entry of entries) {
  const source = path.join(root, entry);
  const destination = path.join(output, entry);
  await fsp.cp(source, destination, { recursive: true, filter: publicFile });
}
await removePlatformMetadata(output);

if (process.platform !== "win32") {
  for (const file of ["install-macos.command", "uninstall-macos.command", "start-bridge.command"]) {
    await fsp.chmod(path.join(output, file), 0o755);
  }
}
await removePlatformMetadata(output);

const files = await listFiles(output);
const unsafe = files.filter((file) => file.split(path.sep).some((name) => !publicFile(name)));
if (unsafe.length) throw new Error(`Unsafe Workshop files: ${unsafe.join(", ")}`);
if (!files.includes("manifest.json") || !files.includes("mod.js") || !files.includes("cover.png")) {
  throw new Error("Workshop package is missing required runtime files.");
}
console.log(`Workshop package ready: ${output}`);
console.log(`${files.length} public files checked.`);
