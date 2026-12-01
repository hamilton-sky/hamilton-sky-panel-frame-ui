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
import { labelsFor, type PanelFrameLabels } from "./labels.js";
import {
  describeLanguage,
  matchLanguage,
  type LanguageInfo,
  type TextDirection,
} from "./languages.js";
import type { ChoicePersistence } from "./persistence.js";

export type LanguagePersistence = ChoicePersistence;

export type LocaleContextValue = {
  /** The language in use, one of `languages`. */
  language: string;
  dir: TextDirection;
  /** The languages the app offers, in the order a picker lists them. */
  languages: LanguageInfo[];
  setLanguage: (language: string) => void;
  /** The components' own words in this language. */
  labels: PanelFrameLabels;
};

export const defaultLanguagePersistence: LanguagePersistence = {
  type: "localStorage",
  key: "panel-frame-language",
};

// Components work without a provider: English, left to right, nothing to change.
const englishLocale: LocaleContextValue = {
  language: "en",
  dir: "ltr",
  languages: [describeLanguage("en")],
  setLanguage: () => {},
  labels: labelsFor("en"),
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

function browserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  return navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
}

/** The saved choice if it is offered, else the browser's best match if `detect`, else the default. */
function startingLanguage(
  offered: readonly string[],
  fallback: string,
  persistence: LanguagePersistence,
  detect: boolean,
): string {
  if (typeof window === "undefined") return fallback;
  const stored = readStoredChoice(persistence);
  if (stored && offered.includes(stored)) return stored;
  if (detect) return matchLanguage(browserLanguages(), offered) ?? fallback;
  return fallback;
}

function applyToDocument(info: LanguageInfo) {
  document.documentElement.lang = info.code;
  document.documentElement.dir = info.dir;
}

export type LocaleProviderProps = {
  children: ReactNode;
  /** Language tags the app offers, such as `["en", "he"]`. The first is the default. */
  languages?: readonly string[];
  /** The language when nothing is saved and nothing is detected. Defaults to the first offered. */
  defaultLanguage?: string;
  /**
   * The language for the first render. Server-rendered apps pass the language they rendered
   * (from a cookie) so the page hydrates without a mismatch.
   */
  initialLanguage?: string;
  /** Follow the browser's languages until the person picks one. On by default. */
  detect?: boolean;
  persistence?: LanguagePersistence;
  /** Extra or replacement words for the components, by language tag. */
  labels?: Readonly<Record<string, Partial<PanelFrameLabels>>>;
  /** Names for the picker, by tag, when the built-in name is not wanted. */
  names?: Readonly<Record<string, string>>;
  /** Sets `lang` and `dir` on `<html>`. On by default. */
  applyDocument?: boolean;
  onLanguageChange?: (language: string) => void;
};

/** Holds the interface language: what the components say and which way the page runs. */
export function LocaleProvider({
  children,
  languages = ["en"],
  defaultLanguage,
  initialLanguage,
  detect = true,
  persistence = defaultLanguagePersistence,
  labels: labelOverrides,
  names,
  applyDocument = true,
  onLanguageChange,
}: LocaleProviderProps) {
  const fallback = defaultLanguage ?? languages[0] ?? "en";
  const [language, setLanguageState] = useState(
    () =>
      initialLanguage ??
      startingLanguage(languages, fallback, persistence, detect),
  );
  const offered = useMemo(
    () => languages.map((code) => describeLanguage(code, names?.[code])),
    [languages, names],
  );
  const info =
    offered.find((item) => item.code === language) ??
    describeLanguage(language);

  useEffect(() => {
    if (applyDocument) applyToDocument(info);
  }, [applyDocument, info]);

  useEffect(() => {
    if (persistence.type !== "localStorage") return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== persistence.key) return;
      if (event.newValue && languages.includes(event.newValue)) {
        setLanguageState(event.newValue);
        onLanguageChange?.(event.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [languages, onLanguageChange, persistence]);

  const setLanguage = useCallback(
    (next: string) => {
      if (!languages.includes(next)) return;
      setLanguageState(next);
      saveStoredChoice(persistence, next);
      onLanguageChange?.(next);
    },
    [languages, onLanguageChange, persistence],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({
      language,
      dir: info.dir,
      languages: offered,
      setLanguage,
      labels: labelsFor(language, labelOverrides),
    }),
    [info.dir, labelOverrides, language, offered, setLanguage],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

/** The current language. Outside a `LocaleProvider` it is English, left to right. */
export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext) ?? englishLocale;
}
