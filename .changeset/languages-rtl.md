---
"panel-frame-ui": minor
---

Support right-to-left languages and switching the interface language. Stylesheets use logical properties, so `dir="rtl"` mirrors the shell, drawer, menus and tooltips (`Tooltip` takes `start` and `end`). Add `LocaleProvider`, `useLocale`, `LanguageControl`, `LanguageSelect` and `getLanguageBootstrapScript`; components take their built-in words from the provider, in English, Hebrew, Arabic, Russian or Spanish, and stay English without one. Add `createMessages` and `useMessages` for an app's own typed string catalogs, and an optional `cookie` mirror on localStorage persistence.
