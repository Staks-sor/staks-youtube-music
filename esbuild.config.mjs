import { build } from "esbuild";

await build({
  entryPoints: ["src/index.ts"],
  outfile: "mod.js",
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node20",
  external: ["@hotbunny/hackhub-content-sdk"],
  loader: { ".html": "text" },
  logLevel: "info",
});
