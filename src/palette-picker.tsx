"use client";

import { useId, type CSSProperties } from "react";
import { useLocale } from "./locale-provider.js";
import { usePalette } from "./palette-provider.js";
import {
  isBuiltInPalette,
  paletteName,
  type Palette,
  type PaletteMode,
} from "./palettes.js";

const MODES: readonly PaletteMode[] = ["dark", "light"];

/** An own palette's swatch colours; a built-in swatch takes them from its data-palette. */
function previewStyle(palette: Palette): CSSProperties | undefined {
  const preview = palette.preview;
  if (!preview || isBuiltInPalette(palette.id)) return undefined;
  return Object.fromEntries(
    Object.entries(preview).map(([name, color]) => [
      `--pf-palette-${name}`,
      color,
    ]),
  ) as CSSProperties;
}

function Swatch({
  palette,
  group,
  checked,
  onPick,
}: {
  palette: Palette;
  group: string;
  checked: boolean;
  onPick: () => void;
}) {
  const { labels } = useLocale();
  return (
    <label className="pf-palette-option">
      <input
        checked={checked}
        className="pf-palette-input"
        name={group}
        onChange={onPick}
        type="radio"
        value={palette.id}
      />
      <span
        aria-hidden="true"
        className="pf-palette-preview"
        data-palette={isBuiltInPalette(palette.id) ? palette.id : undefined}
        style={previewStyle(palette)}
      >
        <span className="pf-palette-bar">
          <span className="pf-palette-dot" />
          <span className="pf-palette-dot" />
          <span className="pf-palette-dot" />
        </span>
        <span className="pf-palette-lines">
          <span className="pf-palette-line" />
          <span className="pf-palette-line" />
        </span>
      </span>
      <span className="pf-palette-name">{paletteName(palette, labels)}</span>
    </label>
  );
}

/**
 * Swatches for the preferred dark and light palettes, each group a set of radio buttons, so
 * arrow keys move within a group. Place it inside `PaletteProvider`.
 */
export function PalettePicker({ className = "" }: { className?: string }) {
  const { palettes, choice, setPalette } = usePalette();
  const { labels } = useLocale();
  const id = useId();
  return (
    <div className={`pf-component pf-palette-picker ${className}`.trim()}>
      {MODES.map((mode) => (
        <fieldset className="pf-palette-group" key={mode}>
          <legend className="pf-palette-legend">
            {mode === "dark" ? labels.paletteDark : labels.paletteLight}
          </legend>
          <div className="pf-palette-options">
            {palettes
              .filter((palette) => palette.mode === mode)
              .map((palette) => (
                <Swatch
                  checked={choice[mode] === palette.id}
                  group={`${id}-${mode}`}
                  key={palette.id}
                  onPick={() => setPalette(mode, palette.id)}
                  palette={palette}
                />
              ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
