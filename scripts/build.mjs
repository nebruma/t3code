// Generates the T3 Code theme (themes/<id>.json) from @nebruma/palette.
// Format: { name, appearance, canvas, accent, colors: {role: hex}, variants: { light|dark: {role: hex} }, version }.
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { theme, darkFlavor, lightFlavor, version, mix } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Every T3 Code colour role, from one flavour. */
function roles(f) {
  const c = f.colors;
  const s = f.state;
  const accent = f.ui.accent;
  const onAccent = f.dark ? c.crust : c.base;
  const tint = (hex, a) => mix(c.base, hex, a);
  // T3 Code draws error/warning/update text with the *Foreground role, on the
  // tinted *Surface and on plain surfaces. It is not the text on a solid fill.
  // Dark: the state colour itself. Light: nudged toward text for >= 4.5:1.
  const stateText = (hex) => (f.dark ? hex : mix(hex, c.text, 0.15));
  const borderStrong = mix(c.surface2, c.overlay0, 0.8);
  const borderSubtle = mix(c.surface2, c.overlay0, 0.45);
  // Muted row text also shows on the selected row (sel); dark needs a lift for 4.5:1.
  const sidebarMuted = f.dark ? mix(c.comment, c.subtext, 0.4) : c.comment;
  return {
    canvas: c.base,
    chrome: c.mantle,
    toolbar: c.mantle,
    toolbarForeground: c.subtext,
    toolbarBorder: borderSubtle,
    toolbarControl: c.surface0,
    toolbarControlForeground: c.text,
    toolbarControlHover: c.surface1,
    surface: c.mantle,
    surfaceRaised: c.surface0,
    surfaceOverlay: c.surface1,
    text: c.text,
    textMuted: c.subtext,
    border: borderStrong,
    input: c.overlay0,
    focus: accent,
    accent,
    accentForeground: onAccent,
    secondary: c.surface1,
    secondaryForeground: c.text,
    muted: c.surface0,
    mutedForeground: c.comment,
    // Placeholder and muted icons sit on raised surfaces (composer, menus); overlay1
    // gave 2.95:1 there. comment keeps them >= 4.4:1, like T3 Code's own palettes.
    placeholder: c.comment,
    // Thread-row metadata (project, machine, time). Keep it below the title.
    secondaryLabel: sidebarMuted,
    iconMuted: c.comment,
    error: s.error,
    errorForeground: stateText(s.error),
    errorSurface: tint(s.error, 0.14),
    warning: s.warn,
    warningForeground: stateText(s.warn),
    warningSurface: tint(s.warn, 0.14),
    update: c.comet,
    updateForeground: stateText(c.comet),
    updateSurface: tint(c.comet, 0.14),
    accentSurface: tint(accent, 0.16),
    accentSurfaceForeground: c.text,
    messageSurface: c.surface0,
    messageForeground: c.text,
    messageAction: accent,
    messageActionForeground: onAccent,
    messageActionHover: mix(accent, c.bright, 0.16),
    codeBackground: c.crust,
    codeForeground: c.text,
    searchMatchBackground: tint(f.ui.search, 0.28),
    searchMatchForeground: c.text,
    searchMatchActiveBackground: f.ui.search,
    searchMatchActiveForeground: onAccent,
    sidebar: c.mantle,
    // Thread titles. T3 Code dims read threads to 75% opacity, so use full text
    // colour: the title then stays brighter than the secondaryLabel metadata.
    sidebarForeground: c.text,
    sidebarMutedForeground: sidebarMuted,
    sidebarControlSurface: c.surface0,
    sidebarRowHover: c.surface0,
    sidebarRowActive: c.sel,
    sidebarRowSelected: c.sel,
    sidebarBorder: borderSubtle,
    terminalBackground: c.base,
    terminalForeground: c.text,
    terminalCursor: c.text,
    terminalSelection: c.sel,
    terminalScrollbar: c.surface2,
    terminalScrollbarHover: c.overlay0,
  };
}

const dark = roles(darkFlavor);
const light = roles(lightFlavor);
const out = {
  name: theme.name,
  appearance: "dark",
  canvas: dark.canvas,
  accent: dark.accent,
  colors: dark,
  variants: { dark, light },
  version: 1,
};

mkdirSync(join(root, "themes"), { recursive: true });
writeFileSync(join(root, "themes", `${theme.id}.json`), JSON.stringify(out, null, 2) + "\n");
console.log(`t3code: wrote themes/${theme.id}.json (${Object.keys(dark).length} roles × 2 appearances, palette v${version})`);
