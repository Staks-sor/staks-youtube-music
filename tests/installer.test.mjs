import assert from "node:assert/strict";
import test from "node:test";
import { BRIDGE_ORIGIN, LEGACY_PATCH_MARKER, PATCH_MARKER, patchMainSource } from "../tools/install-core.mjs";

const fixture = `function U2(e = {}) {
  const t = [
    ..._r,
    "blob:",
    "data:",
    ...M2,
    ...eu(e.gateway),
    ...eu(e.multiplayerGateway),
    ...eu(e.devServer)
  ], r = {
    "img-src": [..._r, "data:", "blob:", "https:"],
    "media-src": [..._r, "data:", "blob:"],
    "connect-src": B2(t)
  };
}
const Zo = [];
function Sb() {
  return $b({
    "img-src": ["data:", "blob:", "https:"],
    "media-src": ["data:", "blob:", "https:"],
    "connect-src": Zo,
  });
}
st.whenReady().then(async () => {
  originalStartup();
});
`;

test("patch adds CSP access and cross-platform bridge autostart", () => {
  const result = patchMainSource(fixture);
  assert.equal(result.changed, true);
  assert.ok(result.source.includes(PATCH_MARKER));
  assert.ok(result.source.includes(BRIDGE_ORIGIN));
  assert.ok(result.source.includes('process.platform === "win32"'));
  assert.ok(result.source.includes('process.platform === "darwin"'));
  assert.ok(result.source.includes('workshop", "content"'));
  assert.ok(result.source.includes("hhYtManifest.id"));
  assert.doesNotThrow(() => new Function(result.source));
  assert.ok(result.source.includes('call "${hhYtScript}"'));
});

test("legacy patches are not silently treated as current", () => {
  assert.throws(() => patchMainSource(`${fixture}\n// ${LEGACY_PATCH_MARKER}\nconst hhYtStartScript = true;`), /upgraded from its backup/);
});

test("patch is idempotent", () => {
  const first = patchMainSource(fixture);
  const second = patchMainSource(first.source);
  assert.equal(second.changed, false);
  assert.equal(second.source, first.source);
});

test("unknown Hackhub builds fail without returning partial output", () => {
  assert.throws(() => patchMainSource("unknown build"), /Unsupported Hackhub build/);
});
