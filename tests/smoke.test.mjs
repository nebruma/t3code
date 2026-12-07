import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("themes/nebruma.json is valid and defines both dark and light variants", () => {
  const data = JSON.parse(readFileSync(join(root, "themes", "nebruma.json"), "utf8"));
  assert.equal(data.name, "Nebruma");
  assert.equal(data.appearance, "dark");
  assert.equal(data.version, 1);
  assert.ok(Object.keys(data.colors).length >= 60);
  assert.deepEqual(Object.keys(data.variants.dark).sort(), Object.keys(data.variants.light).sort());
  for (const variant of [data.colors, data.variants.dark, data.variants.light]) {
    for (const [k, v] of Object.entries(variant)) {
      assert.match(v, /^#[0-9a-f]{6}$/, `${k} = ${v}`);
    }
  }
});

// WCAG 2 contrast ratio between two #rrggbb colours.
function contrast(a, b) {
  const lum = (hex) => {
    const [r, g, bl] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// [foreground role, background role, minimum ratio], as T3 Code pairs them.
// *Foreground state roles are text on the tinted *Surface, not on a solid fill.
const PAIRS = [
  ["text", "canvas", 4.5],
  ["textMuted", "canvas", 4.5],
  ["textMuted", "surfaceOverlay", 4.5],
  ["mutedForeground", "muted", 4.5],
  ["placeholder", "surfaceRaised", 4.5],
  ["iconMuted", "surfaceOverlay", 3],
  ["toolbarForeground", "toolbar", 4.5],
  ["secondaryForeground", "secondary", 4.5],
  ["accentForeground", "accent", 4.5],
  ["accentSurfaceForeground", "accentSurface", 4.5],
  ["messageForeground", "messageSurface", 4.5],
  ["messageActionForeground", "messageAction", 4.5],
  ["codeForeground", "codeBackground", 4.5],
  ["searchMatchForeground", "searchMatchBackground", 4.5],
  ["searchMatchActiveForeground", "searchMatchActiveBackground", 4.5],
  ["errorForeground", "errorSurface", 4.5],
  ["warningForeground", "warningSurface", 4.5],
  ["updateForeground", "updateSurface", 4.5],
  ["sidebarForeground", "sidebar", 4.5],
  ["sidebarMutedForeground", "sidebar", 4.5],
  ["sidebarMutedForeground", "sidebarRowSelected", 4.5],
  ["terminalForeground", "terminalSelection", 4.5],
  ["focus", "canvas", 3],
];

test("text roles meet contrast minimums in both appearances", () => {
  const data = JSON.parse(readFileSync(join(root, "themes", "nebruma.json"), "utf8"));
  for (const [mode, roles] of Object.entries(data.variants)) {
    for (const [fg, bg, min] of PAIRS) {
      const ratio = contrast(roles[fg], roles[bg]);
      assert.ok(ratio >= min, `${mode}: ${fg} ${roles[fg]} on ${bg} ${roles[bg]} = ${ratio.toFixed(2)} < ${min}`);
    }
  }
});
