import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { copyMod, findGame, isWorkshopSource, MOD_ID, parseGameDir, patchArchive } from "./install-core.mjs";

try {
  const layout = findGame(parseGameDir(process.argv.slice(2)));
  const modDir = path.join(layout.gameDir, "mods", MOD_ID);
  console.log(`Hackhub: ${layout.gameDir}`);
  const workshopInstall = isWorkshopSource();
  if (!workshopInstall) await copyMod(modDir);
  const patch = await patchArchive(layout);
  const state = { version: "0.7.1", installedAt: new Date().toISOString(), source: workshopInstall ? "workshop" : "local", ...patch };
  const stateDir = workshopInstall ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..") : modDir;
  await fs.writeFile(path.join(stateDir, "install-state.json"), JSON.stringify(state, null, 2), "utf8");
  console.log(patch.changed ? "Hackhub was patched successfully." : "Hackhub patch is already installed.");
  console.log("Installation complete. Start Hackhub from Steam.");
} catch (error) {
  console.error(`Installation failed: ${error.message}`);
  console.error("Close Hackhub and try again. No game file is replaced without a backup.");
  process.exitCode = 1;
}
