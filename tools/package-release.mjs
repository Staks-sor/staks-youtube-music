import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const releaseDir = path.join(root, "release");
const name = "Hackhub-YouTube-Music-v0.7.1";
const archive = path.join(releaseDir, `${name}.zip`);
const tempRoot = await fsp.mkdtemp(path.join(os.tmpdir(), "hackhub-ytmusic-release-"));
const staging = path.join(tempRoot, name);
const excluded = new Set([".git", ".ytmusic-bridge-venv", "bridge-data", "dist", "node_modules", "release", "__pycache__", ".DS_Store", "install-state.json"]);

await fsp.rm(releaseDir, { recursive: true, force: true });
await fsp.mkdir(releaseDir, { recursive: true });
try {
  await fsp.mkdir(staging, { recursive: true });
  await fsp.cp(root, staging, {
    recursive: true,
    filter: (entry) => {
      const entryName = path.basename(entry);
      return !entryName.startsWith("._") && !excluded.has(entryName);
    },
  });
  if (process.platform !== "win32") {
    for (const file of ["install-macos.command", "uninstall-macos.command", "start-bridge.command"]) {
      await fsp.chmod(path.join(staging, file), 0o755);
    }
  }

  let result;
  if (process.platform === "win32") {
    result = spawnSync("powershell.exe", ["-NoProfile", "-Command", `Compress-Archive -Path '${staging}' -DestinationPath '${archive}' -Force`], { stdio: "inherit" });
  } else {
    result = spawnSync("zip", ["-Xqry", archive, name], { cwd: tempRoot, stdio: "inherit" });
  }
  if (result.status !== 0) throw new Error("Could not create release ZIP.");
  console.log(archive);
} finally {
  await fsp.rm(tempRoot, { recursive: true, force: true });
}
