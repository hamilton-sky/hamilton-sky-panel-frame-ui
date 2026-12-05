# Panel Frame

Panel Frame is a reusable React UI package for dashboards, account screens, and shared application interfaces.

It standardizes structure and interaction patterns while letting each consuming application provide its own brand, route links, account actions, and semantic theme colors.

## Install

```sh
pnpm add panel-frame-ui
```

Import the stylesheet once from the application's root stylesheet or root layout:

```css
@import "panel-frame-ui/styles.css";
```

Then map the app's existing theme values to the `--pf-*` variables. At minimum, set `--pf-background`, `--pf-surface`, `--pf-text`, `--pf-muted`, `--pf-border`, `--pf-accent`, and `--pf-accent-contrast`. The package has sensible defaults for other semantic colors.

## Dashboard shell

The shell owns the left sidebar, mobile drawer, toolbar, and right-hand page area. Pass app-owned navigation links and controls as slots so Next.js `Link`, authorization rules, and product-specific actions stay in the application.

```tsx
import { DashboardShell } from "panel-frame-ui";

<DashboardShell
  brand={<span className="pf-brand">Product</span>}
  navigation={
    <a className="pf-sidebar-link" href="/dashboard" aria-current="page">
      Overview
    </a>
  }
  toolbar={<AccountActions />}
>
  <PageContent />
</DashboardShell>;
```

The sidebar brand is the collapse control. Use non-interactive brand content; Panel Frame adds the custom tooltip and keeps the brand available in the toolbar while the sidebar is collapsed.

Use `pf-sidebar-group`, `pf-sidebar-group-label`, and `pf-sidebar-link` for a consistent navigation hierarchy and active state.
Set `contentAsMain={false}` when the page content already provides its own `<main>` landmark. When `sidebarContext` contains multiple controls, group them in a `<div>` to give them consistent spacing.

## Authentication shell

```tsx
import { AuthCard, AuthShell } from "panel-frame-ui";

<AuthShell brand={<Brand />} aside={<AuthIntro />} utility={<ThemePicker />}>
  <AuthCard>
    <LoginForm />
  </AuthCard>
</AuthShell>;
```

The app owns all form actions, identity-provider links, and recovery URLs. Panel Frame only provides the common frame and visual primitives.

## Shared controls and overlays

Use `Select` for custom option menus and `ContextSwitcher` for organization, workspace, or project context. Options can include descriptions and icons, while the footer can hold app-owned links or actions.

```tsx
import { ContextSwitcher, Select } from "panel-frame-ui";

<Select
  label="Environment"
  name="environment"
  options={[
    { value: "test", label: "Test" },
    { value: "live", label: "Live", description: "Production data" },
  ]}
/>

<ContextSwitcher
  aria-label="Organization"
  label="Organization"
  options={organizations}
  value={activeOrganizationId}
  onValueChange={selectOrganization}
  footer={<a className="pf-select-footer-link" href="/organizations">Manage organizations</a>}
/>
```

`Dialog` provides a modal frame. Use `AlertDialog` for a single decision or `ConfirmDialog` for a standard cancel/confirm action pair. Control visibility with `open` and `onOpenChange`; provide app-specific form content or handlers as children/props.

```tsx
import { AlertDialog, ConfirmDialog, Dialog } from "panel-frame-ui";

<Dialog open={open} onOpenChange={setOpen} title="Edit profile">
  <ProfileForm />
</Dialog>

<ConfirmDialog
  open={confirmOpen}
  onOpenChange={setConfirmOpen}
  title="Delete workspace?"
  description="This action cannot be undone."
  confirmLabel="Delete workspace"
  onConfirm={deleteWorkspace}
/>
```

`ThemeProvider` standardizes theme state and persistence, `ThemeControl` renders a theme picker, and `getThemeBootstrapScript` returns a script for setting the initial theme before the page paints. Pass the same persistence and system-mode settings to the bootstrap script and provider.

```tsx
import { ThemeProvider, getThemeBootstrapScript } from "panel-frame-ui";

const themePersistence = { type: "localStorage", key: "my-app-theme" } as const;
const initialThemeScript = getThemeBootstrapScript(themePersistence);

<ThemeProvider persistence={themePersistence}>
  <App />
</ThemeProvider>;
```

### Color palettes

`PaletteProvider` keeps a preferred dark palette and a preferred light palette, and shows the one for the mode the theme is in, so the light and dark switch moves between them. The package ships ten palettes: Nord, Mocha, Solarized, Dracula and Rosé Pine (dark), and Solarized Light, Latte, Paper, Rosé Pine Dawn and Mint (light). Each sets the `--pf-*` tokens through `--pf-palette-*` colours in `styles/palettes.css`, with text kept at 4.5:1 or better. `PalettePicker` renders each mode as a group of swatches, and `getPaletteBootstrapScript` applies the saved palette before paint; run it after the theme script, with the same options as the provider.

Pass the app's own look as `own` palettes, with `preview` colours for their swatches. They are offered first and chosen by default, and choosing one leaves `<html>` without `data-palette`, so the app's own styles apply. An app with its own tokens can map them from the `--pf-palette-*` colours under `:root[data-palette]`.

```tsx
import { PalettePicker, PaletteProvider, ThemeProvider } from "panel-frame-ui";

const own = [
  { id: "night", mode: "dark", name: "Night", preview: nightColors },
  { id: "day", mode: "light", name: "Day", preview: dayColors },
] as const;

<ThemeProvider persistence={themePersistence}>
  <PaletteProvider
    own={own}
    persistence={{ type: "localStorage", key: "my-app-palette" }}
  >
    <PalettePicker />
  </PaletteProvider>
</ThemeProvider>;
```

`Tooltip` supports a help-button trigger, a wrapper around existing content, or a `triggerProps` button for integrations that need to preserve their own event handlers and attributes.

## Lists, details and forms

`Table` renders rows from a column list. Each column reads `row[key]` unless it has a `cell` renderer; booleans show as Yes or No, and an empty list shows the `empty` message in one full-width row. Pair it with `Pagination` (pass `pageCount`, or `hasNext` when the total is unknown) and a `FilterBar` above it.

```tsx
import { Checkbox, FilterBar, Form, Pagination, Table, TextArea, TextField } from "panel-frame-ui";

<FilterBar label="Filter items" actions={<Button type="submit">Apply</Button>}>
  <TextField label="Name contains" name="q" />
</FilterBar>
<Table
  caption="Items"
  columns={[
    { key: "name", header: "Name" },
    { key: "stock", header: "Stock", align: "end" },
  ]}
  rows={items}
  rowKey={(item) => item.id}
/>
<Pagination page={page} pageCount={pages} onPageChange={setPage} />

<Form error={serverError} busy={saving} onSubmit={save} actions={<Button type="submit">Save</Button>}>
  <TextField label="Name" name="name" />
  <TextArea label="Notes" name="notes" />
  <Checkbox label="Active" name="active" />
</Form>
```

`Form` shows a form-level error (for example a 400 or 409 response) above its fields. `DescriptionList` lays out label and value pairs for a detail page. `Checkbox` and `TextArea` take the same `label`, `hint` and `error` props as `TextField`.

## Motion and theme tokens

Components animate with [Motion](https://motion.dev) only inside a `MotionProvider`, so an app
without one renders exactly as before. `level` is `none`, `subtle` (pages, dialogs, alerts and
empty states fade in) or `full` (they also rise or scale, and table rows stagger in). A person
whose system asks for reduced motion always gets `none`.

```tsx
import { MotionProvider, PageTransition } from "panel-frame-ui";

<MotionProvider level="subtle">
  <PageTransition transitionKey={pathname}>{page}</PageTransition>
</MotionProvider>;
```

Beyond colour, a theme can set `--pf-density` (every padding and gap is multiplied by it),
`--pf-font` and the `--pf-radius-*` tokens, or use the presets on `<html>` or any container:
`data-pf-density="compact|comfortable|spacious"`, `data-pf-shape="sharp|rounded|pill"` and
`data-pf-font="system|serif|mono|rounded"`.

## Languages and right-to-left

Every stylesheet uses logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`), so a page with `dir="rtl"` mirrors without extra CSS: the sidebar moves to the right, the mobile drawer slides in from the right, menus line up on the right, and `Tooltip`'s `start` and `end` placements follow the text direction. Keep new styles logical; a test fails on `left` or `right`.

`LocaleProvider` holds the interface language. It sets `lang` and `dir` on `<html>`, gives every component its own words in that language (built in: English, Hebrew, Arabic, Russian and Spanish), and remembers the choice. Until the person picks one, it follows the browser's languages. `LanguageControl` is the picker, and `getLanguageBootstrapScript` sets `lang` and `dir` before the first paint so a right-to-left page never flashes left to right. Without a provider, the components speak English as before.

```tsx
import {
  LanguageControl,
  LocaleProvider,
  getLanguageBootstrapScript,
} from "panel-frame-ui";

const languages = ["en", "he", "ar", "ru", "es"];
// `cookie` also writes the choice to a cookie, so server-rendered pages can use it.
const languagePersistence = {
  type: "localStorage",
  key: "my-app-language",
  cookie: "my-app-language",
} as const;
const initialLanguageScript = getLanguageBootstrapScript(languagePersistence, {
  languages,
});

<LocaleProvider languages={languages} persistence={languagePersistence}>
  <App />
  <LanguageControl />
</LocaleProvider>;
```

Pass `labels` to add a language the components do not know yet or to change a word (`labels={{ fr: { cancel: "Annuler", ... } }}`), and `names` to change how the picker names a language. Server-rendered apps pass `initialLanguage` (read from the cookie) so hydration matches.

An app keeps its own words with `createMessages` and `useMessages`. The source language holds every key; type each translation as `MessageCatalog<Key>` and TypeScript refuses a missing or unknown key. `{name}` slots are filled in (numbers in the language's own digits), and a message can have plural forms chosen with `Intl.PluralRules`, including Hebrew's and Arabic's dual forms.

```tsx
import {
  createMessages,
  useMessages,
  type MessageCatalog,
} from "panel-frame-ui";

const en = {
  "inbox.title": "Inbox",
  "inbox.count": { one: "{count} item", other: "{count} items" },
} as const satisfies MessageCatalog;
type Key = keyof typeof en;
const he: MessageCatalog<Key> = {
  "inbox.title": "תיבה נכנסת",
  "inbox.count": {
    one: "פריט אחד",
    two: "שני פריטים",
    other: "{count} פריטים",
  },
};
export const messages = createMessages<Key>({ en, he });

function InboxTitle({ count }: { count: number }) {
  const t = useMessages(messages);
  return (
    <h1>
      {t("inbox.title")} · {t("inbox.count", { count })}
    </h1>
  );
}
```

Outside React, `messages.translate(language, key, values)` does the same. Show people's own content with `dir="auto"` so a Hebrew note reads right to left inside an English page and the other way round.

## Icons

`Icon` draws one [Lucide](https://lucide.dev) icon in the current text colour. Import the glyphs you use from `lucide-react` (a dependency of this package), so the bundle keeps only those:

```tsx
import { Calendar, Plus } from "lucide-react";
import { Button, EmptyState, Icon } from "panel-frame-ui";

<Icon icon={Calendar} />                         // 16px, decorative (aria-hidden)
<Icon icon={Calendar} label="Due date" size="lg" /> // role="img", named
<Button icon={Plus}>New booking</Button>          // the text stays the button's name
<EmptyState icon={Calendar} title="No bookings yet" />
```

Sizes are `sm` (14), `md` (16, the default), `lg` (20), `xl` (32) or a number of px. An icon is decoration unless it has a `label`; give it one only when no text beside it says the same thing. Lucide is ISC licensed; see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## Components

The package exports `DashboardShell`, `AuthShell`, `AuthCard`, `Button`, `Icon`, `Card`, `Badge`, `Alert`, `Field`, `TextField`, `TextArea`, `SelectField`, `Checkbox`, `Table`, `Pagination`, `DescriptionList`, `Form`, `FilterBar`, `EmptyState`, `Skeleton`, `PageHeader`, `Select`, `ContextSwitcher`, `Dialog`, `AlertDialog`, `ConfirmDialog`, `Tooltip`, `ThemeProvider`, `ThemeControl`, `ThemeSelect`, `useTheme`, `getThemeBootstrapScript`, `PaletteProvider`, `PalettePicker`, `usePalette`, `getPaletteBootstrapScript`, `LocaleProvider`, `useLocale`, `LanguageControl`, `LanguageSelect`, `getLanguageBootstrapScript`, `createMessages`, and `useMessages`.

React and React DOM are peer dependencies. The package does not depend on Next.js; pass framework links as React children in the app-owned navigation.

## Repository checks

Run `pnpm health` to build the package, lint and format-check the source, run component tests, and check type safety, unused code, duplication, and package exports. GitHub Actions runs those checks on pushes and pull requests, along with OSV-Scanner for dependency vulnerabilities, Gitleaks for secrets, and actionlint for workflow syntax.

The package is ESM-only. Are The Types Wrong? checks the JavaScript entry point; Publint checks the stylesheet export and published files.

## Releases

This repository uses Changesets. Add a changeset with `pnpm changeset` when a change is ready for release. Merging it to `main` opens or updates a version pull request. Merging that version pull request publishes the package and creates a GitHub release. Versioning permissions and npm publishing permissions are separated into different workflow jobs.

The npm package is published publicly with npm trusted publishing from `.github/workflows/release.yml`. For the first publish, use Node 22.14 or later and npm 11.5.1 or later, run `pnpm install --frozen-lockfile` and `pnpm health`, then publish version `0.1.0` with `npm publish --access public` from an npm account you control. Then, in the package's npm settings, add a GitHub Actions trusted publisher for user `zakaihamilton`, repository `panel-frame-ui`, and workflow `release.yml`, and allow direct `npm publish`. Enable GitHub Actions to create pull requests in the repository settings. GitHub may ask a repository writer to approve the health workflow on the automatically created version pull request before its checks run.

## License

Panel Frame UI is available under the MIT License. See [LICENSE](./LICENSE). The Lucide icons it draws are under the ISC License; see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
