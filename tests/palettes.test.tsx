import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  builtInPalettes,
  getPaletteBootstrapScript,
  getThemeBootstrapScript,
  LocaleProvider,
  type Palette,
  type PaletteContextValue,
  PalettePicker,
  PaletteProvider,
  ThemeProvider,
  usePalette,
  useTheme,
} from "../src/index.js";

const own: Palette[] = [
  {
    id: "night",
    mode: "dark",
    name: "Night",
    preview: {
      background: "#0a0d26",
      surface: "#161b45",
      border: "#2a2f5c",
      text: "#eef1ff",
      muted: "#a9b0d6",
      accent: "#b9c6ff",
      green: "#7fd3a0",
      red: "#ff8a7e",
    },
  },
  { id: "day", mode: "light", name: "Day" },
];

const probe: {
  palette: PaletteContextValue | null;
  setTheme: ((theme: "light" | "dark" | "system") => void) | null;
} = { palette: null, setTheme: null };

function Probe() {
  probe.palette = usePalette();
  probe.setTheme = useTheme().setTheme;
  return null;
}

function renderPalettes(language = "en") {
  return render(
    <LocaleProvider
      defaultLanguage={language}
      detect={false}
      languages={["en", "he"]}
      persistence={{ type: "none" }}
    >
      <ThemeProvider>
        <PaletteProvider own={own}>
          <Probe />
          <PalettePicker />
        </PaletteProvider>
      </ThemeProvider>
    </LocaleProvider>,
  );
}

const root = () => document.documentElement;

beforeEach(() => {
  window.localStorage.clear();
  delete root().dataset.palette;
  delete root().dataset.theme;
});

describe("PaletteProvider", () => {
  it("starts on the app's own look, which leaves <html> without a palette", () => {
    renderPalettes();
    expect(probe.palette?.choice).toEqual({ dark: "night", light: "day" });
    expect(probe.palette?.mode).toBe("light");
    expect(root().dataset.palette).toBeUndefined();
  });

  it("shows the preferred palette of the mode the theme is in, and saves both", () => {
    renderPalettes();
    act(() => probe.palette?.setPalette("dark", "dracula"));
    act(() => probe.palette?.setPalette("light", "paper"));
    expect(root().dataset.palette).toBe("paper");
    expect(window.localStorage.getItem("panel-frame-palette")).toBe(
      "dracula,paper",
    );

    act(() => probe.setTheme?.("dark"));
    expect(probe.palette?.mode).toBe("dark");
    expect(root().dataset.palette).toBe("dracula");

    act(() => probe.palette?.setPalette("dark", "night"));
    expect(root().dataset.palette).toBeUndefined();
  });

  it("reads the saved palettes and ignores one of the wrong mode or unknown", () => {
    window.localStorage.setItem("panel-frame-theme", "dark");
    window.localStorage.setItem("panel-frame-palette", "paper,gone");
    renderPalettes();
    expect(probe.palette?.choice).toEqual({ dark: "night", light: "day" });

    window.localStorage.setItem("panel-frame-palette", "nord,mint");
    renderPalettes();
    expect(probe.palette?.choice).toEqual({ dark: "nord", light: "mint" });
    expect(root().dataset.palette).toBe("nord");
  });
});

describe("PaletteProvider with a new own array each render", () => {
  it("keeps the person's pick", () => {
    const tree = (palettes: Palette[]) => (
      <ThemeProvider>
        <PaletteProvider own={palettes}>
          <Probe />
        </PaletteProvider>
      </ThemeProvider>
    );
    const { rerender } = render(tree([...own]));
    act(() => probe.palette?.setPalette("light", "latte"));
    rerender(tree(own.map((palette) => ({ ...palette, name: "Renamed" }))));
    expect(probe.palette?.choice.light).toBe("latte");
    expect(probe.palette?.palettes[0]?.name).toBe("Renamed");
  });
});

describe("PalettePicker", () => {
  it("offers each mode as a group of radio swatches, own palettes first", () => {
    renderPalettes();
    const dark = screen.getByRole("group", { name: "Dark palette" });
    const names = [...dark.querySelectorAll(".pf-palette-name")].map(
      (node) => node.textContent,
    );
    expect(names).toEqual([
      "Night",
      "Nord",
      "Mocha",
      "Solarized",
      "Dracula",
      "Rosé Pine",
    ]);
    fireEvent.click(screen.getByRole("radio", { name: "Mocha" }));
    expect(probe.palette?.choice.dark).toBe("mocha");
    expect(
      (screen.getByRole("radio", { name: "Mocha" }) as HTMLInputElement)
        .checked,
    ).toBe(true);
  });

  it("paints built-in swatches from their CSS and own ones from their preview", () => {
    const { container } = renderPalettes();
    const previews = container.querySelectorAll<HTMLElement>(
      ".pf-palette-preview",
    );
    expect(previews[0]?.dataset.palette).toBeUndefined();
    expect(previews[0]?.style.getPropertyValue("--pf-palette-background")).toBe(
      "#0a0d26",
    );
    expect(previews[1]?.dataset.palette).toBe("nord");
  });

  it("names plain-word palettes in the interface language", () => {
    renderPalettes("he");
    expect(
      screen.getByRole("group", { name: "ערכת צבעים בהירה" }),
    ).toBeTruthy();
    expect(screen.getByRole("radio", { name: "נייר" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Latte" })).toBeTruthy();
  });
});

describe("getPaletteBootstrapScript", () => {
  it("sets the saved palette for the theme before the app loads", () => {
    window.localStorage.setItem("app-theme", "dark");
    window.localStorage.setItem("app-palette", "mocha,latte");
    const persistence = { type: "localStorage", key: "app-palette" } as const;
    new Function(
      getThemeBootstrapScript({ type: "localStorage", key: "app-theme" }),
    )();
    new Function(getPaletteBootstrapScript({ own, persistence }))();
    expect(root().dataset.palette).toBe("mocha");
  });

  it("leaves the app's own look alone, and ignores a palette not offered", () => {
    window.localStorage.setItem("panel-frame-palette", "nord,gone");
    root().dataset.theme = "light";
    new Function(getPaletteBootstrapScript({ own }))();
    expect(root().dataset.palette).toBeUndefined();

    new Function(getPaletteBootstrapScript())();
    expect(root().dataset.palette).toBe("solarized-light");
  });
});

describe("palettes.css", () => {
  const css = readFileSync("styles/palettes.css", "utf8");
  const colors = (id: string) => {
    const block = css.match(
      new RegExp(`\\[data-palette="${id}"\\] \\{([^}]*)\\}`),
    )?.[1];
    return Object.fromEntries(
      [
        ...(block ?? "").matchAll(/--pf-palette-([\w-]+): (#[0-9a-f]{6});/g),
      ].map(([, name, value]) => [name, value as string]),
    );
  };
  const luminance = (hex: string) => {
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
      const value = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
      return value <= 0.03928
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a = "", b = "") => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
  };

  it("defines every built-in palette with all its colours", () => {
    for (const { id } of builtInPalettes) {
      expect(Object.keys(colors(id)), id).toEqual([
        "deep",
        "background",
        "surface",
        "raised",
        "text",
        "muted",
        "border",
        "accent",
        "on-accent",
        "blue",
        "green",
        "red",
        "yellow",
        "extra",
      ]);
    }
  });

  it("keeps text readable: 4.5:1 for words, 3:1 for status colours", () => {
    for (const { id } of builtInPalettes) {
      const p = colors(id);
      for (const ink of ["text", "muted"]) {
        for (const ground of ["background", "surface", "raised"]) {
          expect(
            contrast(p[ink], p[ground]),
            `${id} ${ink}/${ground}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
      expect(
        contrast(p["on-accent"], p.accent),
        `${id} on-accent`,
      ).toBeGreaterThanOrEqual(4.5);
      for (const hue of ["accent", "blue", "green", "red", "yellow", "extra"]) {
        expect(
          contrast(p[hue], p.surface),
          `${id} ${hue}`,
        ).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
