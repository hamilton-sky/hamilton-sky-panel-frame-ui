import { readStoredScript } from "./internal/read-stored-script.js";
import {
  builtInPalettes,
  defaultPaletteChoice,
  defaultPalettePersistence,
  offeredPalettes,
  type Palette,
  type PaletteChoice,
  type PalettePersistence,
} from "./palettes.js";

/**
 * A script for `<head>`, after the theme's, that sets `data-palette` on `<html>` before the first
 * paint, so a saved palette never flashes the default colours. It picks what `PaletteProvider`
 * will: the saved palette for the mode showing, else the default one. Pass the same options.
 */
export function getPaletteBootstrapScript(
  options: {
    own?: readonly Palette[];
    initial?: Partial<PaletteChoice>;
    persistence?: PalettePersistence;
  } = {},
): string {
  const palettes = offeredPalettes(options.own);
  const ids = (mode: string) =>
    palettes.filter((palette) => palette.mode === mode).map(({ id }) => id);
  const config = JSON.stringify({
    persistence: options.persistence ?? defaultPalettePersistence,
    fallback: defaultPaletteChoice(palettes, options.initial),
    offered: { dark: ids("dark"), light: ids("light") },
    builtIn: builtInPalettes.map(({ id }) => id),
  }).replaceAll("<", "\\u003c");

  return `(() => {
  const config = ${config};
  ${readStoredScript}
  const theme = document.documentElement.dataset.theme;
  const mode = theme === "dark" || theme === "light" ? theme : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const saved = (stored || "").split(",")[mode === "dark" ? 0 : 1];
  const id = config.offered[mode].includes(saved) ? saved : config.fallback[mode];
  if (config.builtIn.includes(id)) document.documentElement.dataset.palette = id;
})();`;
}
