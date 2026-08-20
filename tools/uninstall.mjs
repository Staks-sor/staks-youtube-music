import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import * as asar from "@electron/asar";
import { findGame, MOD_ID, parseGameDir, PATCH_MARKER, sha256 } from "./install-core.mjs";

try {
  const layout = findGame(parseGameDir(process.argv.slice(2)));
  const modDir = path.join(layout.gameDir, "mods", MOD_ID);
  const stateFile = path.join(modDir, "install-state.json");
  const state = JSON.parse(await fsp.readFile(stateFile, "utf8"));
  const main = asar.extractFile(layout.appAsar, "dist-electron/main2.js").toString("utf8");
  if (main.includes(PATCH_MARKER) || main.includes("hhYtStartScript")) {
    if (!state.backup || !fs.existsSync(state.backup)) throw new Error("Original app.asar backup is missing.");
    if (state.patchedHash && sha256(layout.appAsar) !== state.patchedHash) {
      throw new Error("app.asar changed after installation. Verify Hackhub files in Steam instead of restoring an old backup.");
    }
    await fsp.copyFile(state.backup, layout.appAsar);
    await fsp.rm(state.backup, { force: true });
    console.log("Original Hackhub app.asar restored.");
  } else {
    console.log("Hackhub patch is already absent; the game was probably updated or verified by Steam.");
  }
  process.chdir(layout.gameDir);
  await fsp.rm(modDir, { recursive: true, force: true });
  console.log("YouTube Music mod removed.");
} catch (error) {
  console.error(`Uninstall failed: ${error.message}`);
  process.exitCode = 1;
}
