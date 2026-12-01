import { directionOf } from "./languages.js";
import type { LanguagePersistence } from "./locale-provider.js";

/**
 * A script for `<head>` that sets `lang` and `dir` on `<html>` before the first paint, so a
 * right-to-left page never flashes left to right. It picks the same language `LocaleProvider`
 * will: the saved choice, else the browser's best match (when `detect`), else the default.
 */
export function getLanguageBootstrapScript(
  persistence: LanguagePersistence,
  options: {
    languages: readonly string[];
    defaultLanguage?: string;
    detect?: boolean;
  },
): string {
  const languages = [...options.languages];
  const config = JSON.stringify({
    persistence,
    languages,
    fallback: options.defaultLanguage ?? languages[0] ?? "en",
    detect: options.detect ?? true,
    rtl: languages.filter((code) => directionOf(code) === "rtl"),
  }).replaceAll("<", "\\u003c");

  return `(() => {
  const config = ${config};
  const offered = config.languages;
  let choice = null;
  try {
    if (config.persistence.type === "localStorage") {
      choice = localStorage.getItem(config.persistence.key);
    } else if (config.persistence.type === "cookie") {
      const prefix = encodeURIComponent(config.persistence.name) + "=";
      const entry = document.cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix));
      choice = entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
    }
  } catch {}
  if (!choice || !offered.includes(choice)) {
    choice = null;
    if (config.detect) {
      const lower = offered.map((code) => code.toLowerCase());
      for (const wanted of navigator.languages || [navigator.language]) {
        const exact = lower.indexOf(wanted.toLowerCase());
        const base = wanted.split("-")[0].toLowerCase();
        const index = exact >= 0 ? exact : lower.findIndex((code) => code.split("-")[0] === base);
        if (index >= 0) { choice = offered[index]; break; }
      }
    }
  }
  choice = choice || config.fallback;
  document.documentElement.lang = choice;
  document.documentElement.dir = config.rtl.includes(choice) ? "rtl" : "ltr";
})();`;
}
