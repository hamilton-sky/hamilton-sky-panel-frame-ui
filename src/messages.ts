import { useMemo } from "react";
import { fillTemplate, type TemplateValues } from "./internal/template.js";
import { useLocale } from "./locale-provider.js";

/** Forms of one message by plural category (`Intl.PluralRules`); `other` is required. */
export type PluralMessage = { other: string } & Partial<
  Record<"zero" | "one" | "two" | "few" | "many", string>
>;

/** One message: plain text with `{name}` slots, or plural forms chosen by `{count}`. */
export type Message = string | PluralMessage;

/**
 * An app's words in one language, by key. Type a translation as `MessageCatalog<Key>`, with
 * `Key` taken from the source language, and TypeScript refuses a missing or unknown key.
 */
export type MessageCatalog<Key extends string = string> = Readonly<
  Record<Key, Message>
>;

export type MessageValues = TemplateValues;

export type Messages<Key extends string> = {
  /** The language a missing translation falls back to. */
  readonly fallback: string;
  /** The text of `key` in `language`, with `values` filled in. */
  translate: (language: string, key: Key, values?: MessageValues) => string;
};

/** Translates one key; `t` from `useMessages` or `messages.translate` in code outside React. */
export type Translate<Key extends string> = (
  key: Key,
  values?: MessageValues,
) => string;

function pick(
  message: Message,
  language: string,
  values?: MessageValues,
): string {
  if (typeof message === "string") return message;
  const count = values?.count;
  if (typeof count !== "number") return message.other;
  let category: Intl.LDMLPluralRule = "other";
  try {
    category = new Intl.PluralRules(language).select(count);
  } catch {
    // An unknown language uses `other`.
  }
  // Hebrew and Arabic write 0 and 1 with their own forms; fall back to `other` when not given.
  if (count === 0 && message.zero !== undefined) return message.zero;
  return message[category] ?? message.other;
}

/**
 * Collects an app's catalogs. `catalogs[fallback]` must hold every key; other languages may be
 * partial while they are being translated, and show the fallback's words where they are.
 */
export function createMessages<Key extends string>(
  catalogs: Readonly<Record<string, Partial<MessageCatalog<Key>>>>,
  options: { fallback?: string } = {},
): Messages<Key> {
  const fallback = options.fallback ?? "en";
  return {
    fallback,
    translate(language, key, values) {
      const base = language.split("-")[0] ?? language;
      const own = catalogs[language]?.[key] ?? catalogs[base]?.[key];
      const message = own ?? catalogs[fallback]?.[key];
      if (message === undefined) return key;
      const used = own === undefined ? fallback : language;
      return fillTemplate(pick(message, used, values), values, used);
    },
  };
}

/** `t(key, values)` in the current language of the nearest `LocaleProvider`. */
export function useMessages<Key extends string>(
  messages: Messages<Key>,
): Translate<Key> {
  const { language } = useLocale();
  return useMemo<Translate<Key>>(
    () => (key, values) => messages.translate(language, key, values),
    [language, messages],
  );
}
