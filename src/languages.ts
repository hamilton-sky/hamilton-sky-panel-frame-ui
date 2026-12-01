export type TextDirection = "ltr" | "rtl";

/** A language an app offers: its code, its own name for itself, and its writing direction. */
export type LanguageInfo = {
  /** A BCP 47 tag, such as `en`, `he` or `pt-BR`. */
  code: string;
  /** The language's name in that language (`עברית`, not `Hebrew`), as a picker shows it. */
  name: string;
  dir: TextDirection;
};

// Languages written right to left, by base subtag. `iw` is the old code for Hebrew.
const RIGHT_TO_LEFT = new Set([
  "ar",
  "arc",
  "ckb",
  "dv",
  "fa",
  "he",
  "iw",
  "ks",
  "ku-Arab",
  "nqo",
  "ps",
  "sd",
  "syr",
  "ug",
  "ur",
  "yi",
]);

const NATIVE_NAMES: Readonly<Record<string, string>> = {
  ar: "العربية",
  en: "English",
  es: "Español",
  he: "עברית",
  ru: "Русский",
};

/** The writing direction of a language tag. */
export function directionOf(code: string): TextDirection {
  const base = code.split("-")[0]?.toLowerCase() ?? "";
  return RIGHT_TO_LEFT.has(code) || RIGHT_TO_LEFT.has(base) ? "rtl" : "ltr";
}

/** The language's name for itself, from the built-in list or the browser's `Intl.DisplayNames`. */
function nativeName(code: string): string {
  const known = NATIVE_NAMES[code];
  if (known) return known;
  try {
    const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
    if (name) return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    // An unknown tag shows as itself.
  }
  return code;
}

/** Describes a language from its tag; pass `name` to replace the built-in name. */
export function describeLanguage(code: string, name?: string): LanguageInfo {
  return { code, name: name ?? nativeName(code), dir: directionOf(code) };
}

/**
 * The best of `offered` for a list of preferred tags (as `navigator.languages` gives them):
 * an exact match first, then a match on the base language. `null` when nothing fits.
 */
export function matchLanguage(
  preferred: readonly string[],
  offered: readonly string[],
): string | null {
  const lower = offered.map((code) => code.toLowerCase());
  for (const wanted of preferred) {
    const exact = lower.indexOf(wanted.toLowerCase());
    if (exact >= 0) return offered[exact] ?? null;
    const base = wanted.split("-")[0]?.toLowerCase();
    const partial = lower.findIndex(
      (code) => code === base || code.split("-")[0] === base,
    );
    if (partial >= 0) return offered[partial] ?? null;
  }
  return null;
}
