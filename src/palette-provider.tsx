"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  readStoredChoice,
  saveStoredChoice,
} from "./internal/stored-choice.js";
import {
  applyPalette,
  defaultPaletteChoice,
  defaultPalettePersistence,
  offeredPalettes,
  parsePaletteChoice,
  serializePaletteChoice,
  type Palette,
  type PaletteChoice,
  type PaletteMode,
  type PalettePersistence,
} from "./palettes.js";
import { useTheme } from "./theme-provider.js";
import type { ThemeChoice } from "./theme-select.js";

export type PaletteContextValue = {
  /** Every palette offered: the app's own first, then the built-in ones. */
  palettes: Palette[];
  choice: PaletteChoice;
  /** The mode showing now, from the theme (and the device setting when it is System). */
  mode: PaletteMode;
  setPalette: (mode: PaletteMode, id: string) => void;
};

export type PaletteProviderProps = {
  children: ReactNode;
  /** The app's own looks (one per mode is usual), offered first and chosen by default. */
  own?: readonly Palette[];
  initial?: Partial<PaletteChoice>;
  persistence?: PalettePersistence;
  onPaletteChange?: (choice: PaletteChoice) => void;
};

const PaletteContext = createContext<PaletteContextValue | null>(null);
const darkQuery = "(prefers-color-scheme: dark)";

function modeOf(theme: ThemeChoice): PaletteMode {
  if (theme !== "system") return theme;
  return window.matchMedia(darkQuery).matches ? "dark" : "light";
}

/**
 * Keeps a preferred dark and a preferred light palette, and shows the one for the mode the
 * theme is in. Place it inside `ThemeProvider`.
 */
export function PaletteProvider({
  children,
  own,
  initial,
  persistence = defaultPalettePersistence,
  onPaletteChange,
}: PaletteProviderProps) {
  const { theme } = useTheme();
  const palettes = useMemo(() => offeredPalettes(own), [own]);
  // The saved choice is read again only when the offered ids change, not on a new `own` array.
  const offeredKey = palettes.map(({ mode, id }) => `${mode}:${id}`).join(" ");
  const initialDark = initial?.dark;
  const initialLight = initial?.light;
  const [choice, setChoice] = useState<PaletteChoice>(() =>
    defaultPaletteChoice(palettes, initial),
  );
  const [mode, setMode] = useState<PaletteMode>("light");

  useEffect(() => {
    const offered = offeredKey.split(" ").map((entry) => {
      const [paletteMode, id = ""] = entry.split(":");
      return { mode: paletteMode as PaletteMode, id };
    });
    const fallback = defaultPaletteChoice(offered, {
      dark: initialDark,
      light: initialLight,
    });
    const read = (value: string | null) =>
      parsePaletteChoice(value, offered, fallback);
    setChoice(read(readStoredChoice(persistence)));
    if (persistence.type !== "localStorage") return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== persistence.key && event.key !== null) return;
      setChoice(read(event.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [initialDark, initialLight, offeredKey, persistence]);

  useEffect(() => {
    const show = () => {
      const next = modeOf(theme);
      setMode(next);
      applyPalette(choice[next]);
    };
    show();
    if (theme !== "system") return;
    const media = window.matchMedia(darkQuery);
    media.addEventListener("change", show);
    return () => media.removeEventListener("change", show);
  }, [choice, theme]);

  const setPalette = useCallback(
    (paletteMode: PaletteMode, id: string) => {
      const next = { ...choice, [paletteMode]: id };
      setChoice(next);
      saveStoredChoice(persistence, serializePaletteChoice(next));
      onPaletteChange?.(next);
    },
    [choice, onPaletteChange, persistence],
  );

  const value = useMemo(
    () => ({ palettes, choice, mode, setPalette }),
    [choice, mode, palettes, setPalette],
  );
  return (
    <PaletteContext.Provider value={value}>{children}</PaletteContext.Provider>
  );
}

export function usePalette() {
  const value = useContext(PaletteContext);
  if (!value) {
    throw new Error("usePalette must be used within a PaletteProvider.");
  }
  return value;
}
