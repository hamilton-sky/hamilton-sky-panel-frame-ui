# panel-frame-ui

## 0.3.0

### Minor Changes

- 821ae9b: Add named color palettes. `PaletteProvider` keeps a preferred dark and light palette and shows the one for the current theme; `PalettePicker` renders them as swatches; `getPaletteBootstrapScript` applies the saved one before paint. Ten palettes ship in `styles/palettes.css` (Nord, Mocha, Solarized, Dracula, Rosé Pine, Solarized Light, Latte, Paper, Rosé Pine Dawn, Mint), and an app's own look can be offered first as its default.
- 0156ead: Support right-to-left languages and switching the interface language. Stylesheets use logical properties, so `dir="rtl"` mirrors the shell, drawer, menus and tooltips (`Tooltip` takes `start` and `end`). Add `LocaleProvider`, `useLocale`, `LanguageControl`, `LanguageSelect` and `getLanguageBootstrapScript`; components take their built-in words from the provider, in English, Hebrew, Arabic, Russian or Spanish, and stay English without one. Add `createMessages` and `useMessages` for an app's own typed string catalogs, and an optional `cookie` mirror on localStorage persistence.
- 9a38c04: Add `Icon`, which draws a Lucide icon (ISC) at the panel-frame sizes, and `icon` props on `Button` and `EmptyState`.
- 2bf131c: Add Motion animations behind a `MotionProvider` (levels none, subtle, full; reduced motion respected), `PageTransition` and `Reveal`; scale spacing with `--pf-density` and add density, shape and font presets; let `ConfirmDialog` pass attributes to its confirm button; mark the pagination status with `data-pagination-status`.
- 1d3975e: Add `Table`, `Checkbox`, `TextArea`, `Pagination`, `DescriptionList`, `Form` and `FilterBar` for list, detail and form pages.

## 0.2.5

### Patch Changes

- 104f027: Keep the sidebar brand toggle anchored through collapse, smooth the sidebar transition, and improve tooltip dismissal and placement.

## 0.2.4

### Patch Changes

- d35936c: Improve accessibility for mobile navigation and custom select controls.

## 0.2.3

### Patch Changes

- ccc8213: Keep mobile drawer dismissal clickable, preserve visible brand names in accessible labels, and place select popovers inside a named landmark.

## 0.2.2

### Patch Changes

- acea0a4: Rotate select chevrons while their menus are open, respecting reduced motion.

## 0.2.1

### Patch Changes

- 483541d: Animate sidebar collapse and expansion, and let dashboard toolbar content use the available width.

## 0.2.0

### Minor Changes

- c472c0a: Add shared select and context switcher controls, modal dialogs, tooltip, and persisted theme provider utilities.

### Patch Changes

- 5f2c592: Remove application-specific naming from shared package documentation and sidebar styles.
- 4e00d80: Split the exported stylesheet into focused CSS files while keeping the public import unchanged.

## 0.1.1

### Patch Changes

- 79c6325: Fix field accessibility attributes and mobile navigation drawer focus handling.
