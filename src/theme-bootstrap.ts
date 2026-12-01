import { readStoredScript } from "./internal/read-stored-script.js";
import type { ThemeChoice } from "./theme-select.js";
import type { ThemePersistence, ThemeSystemMode } from "./theme-types.js";

export function getThemeBootstrapScript(
  persistence: ThemePersistence,
  options: { initialTheme?: ThemeChoice; systemMode?: ThemeSystemMode } = {},
): string {
  const config = JSON.stringify({
    initialTheme: options.initialTheme ?? "system",
    persistence,
    systemMode: options.systemMode ?? "system",
  }).replaceAll("<", "\\u003c");

  return `(() => {
  const config = ${config};
  const valid = ["system", "light", "dark"];
  ${readStoredScript}
  let choice = stored && valid.includes(stored) ? stored : config.initialTheme;
  let applied = choice;
  if (choice === "system" && config.systemMode === "resolved") {
    applied = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = applied;
})();`;
}
