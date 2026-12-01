import type { PanelFrameLabels } from "./labels.js";
import type { ChoicePersistence } from "./persistence.js";

export type PaletteMode = "dark" | "light";

/** The colours a swatch shows for an app's own palette; built-in ones take theirs from CSS. */
export type PalettePreview = {
  background: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  green: string;
  red: string;
};

/**
 * A colour palette for one mode. A built-in palette is styled by `styles/palettes.css`; an app's
 * own palette (its usual look) names itself and gives `preview` colours for its swatch.
 */
export type Palette = {
  id: string;
  mode: PaletteMode;
  name?: string;
  preview?: PalettePreview;
};

/** The palette a person prefers in each mode; the light and dark switch moves between them. */
export type PaletteChoice = Record<PaletteMode, string>;

export type PalettePersistence = ChoicePersistence;

export const builtInPalettes = [
  { id: "nord", mode: "dark" },
  { id: "mocha", mode: "dark" },
  { id: "solarized", mode: "dark" },
  { id: "dracula", mode: "dark" },
  { id: "rose-pine", mode: "dark" },
  { id: "solarized-light", mode: "light" },
  { id: "latte", mode: "light" },
  { id: "paper", mode: "light" },
  { id: "rose-pine-dawn", mode: "light" },
  { id: "mint", mode: "light" },
] as const satisfies readonly Palette[];

export type BuiltInPaletteId = (typeof builtInPalettes)[number]["id"];

export const defaultPalettePersistence: PalettePersistence = {
  type: "localStorage",
  key: "panel-frame-palette",
};

/** Proper names stay as their makers wrote them; plain words come from the labels. */
const PROPER_NAMES: Partial<Record<BuiltInPaletteId, string>> = {
  nord: "Nord",
  mocha: "Mocha",
  solarized: "Solarized",
  dracula: "Dracula",
  "rose-pine": "Rosé Pine",
  "rose-pine-dawn": "Rosé Pine Dawn",
  latte: "Latte",
};

const WORD_NAMES: Partial<Record<BuiltInPaletteId, keyof PanelFrameLabels>> = {
  "solarized-light": "paletteSolarizedLight",
  paper: "palettePaper",
  mint: "paletteMint",
};

const BUILT_IN_IDS = new Set<string>(builtInPalettes.map(({ id }) => id));

export function isBuiltInPalette(id: string): id is BuiltInPaletteId {
  return BUILT_IN_IDS.has(id);
}

export function paletteName(palette: Palette, labels: PanelFrameLabels) {
  if (palette.name) return palette.name;
  if (!isBuiltInPalette(palette.id)) return palette.id;
  const word = WORD_NAMES[palette.id];
  return word ? labels[word] : (PROPER_NAMES[palette.id] ?? palette.id);
}

/** The app's own palettes first, then the built-in ones. */
export function offeredPalettes(own: readonly Palette[] = []): Palette[] {
  return [...own, ...builtInPalettes];
}

/** The preferred palettes before any pick: `initial`, else the first offered for each mode. */
export function defaultPaletteChoice(
  palettes: readonly Palette[],
  initial: Partial<PaletteChoice> = {},
): PaletteChoice {
  const first = (mode: PaletteMode) =>
    palettes.find((palette) => palette.mode === mode)?.id ?? "";
  return {
    dark: initial.dark ?? first("dark"),
    light: initial.light ?? first("light"),
  };
}

/** Stored as `dark,light`. A part naming no offered palette of its mode keeps the fallback. */
export function parsePaletteChoice(
  value: string | null,
  palettes: readonly Palette[],
  fallback: PaletteChoice,
): PaletteChoice {
  const [dark, light] = (value ?? "").split(",");
  const offered = (mode: PaletteMode, id: string | undefined) =>
    palettes.some((palette) => palette.mode === mode && palette.id === id);
  return {
    dark: dark && offered("dark", dark) ? dark : fallback.dark,
    light: light && offered("light", light) ? light : fallback.light,
  };
}

export function serializePaletteChoice(choice: PaletteChoice) {
  return `${choice.dark},${choice.light}`;
}

/** Built-in palettes set `data-palette` on `<html>`; an app's own palette leaves it unset. */
export function applyPalette(id: string) {
  const root = document.documentElement;
  if (isBuiltInPalette(id)) root.dataset.palette = id;
  else delete root.dataset.palette;
}
